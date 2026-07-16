package com.lostandfound.service;

import com.lostandfound.dto.CategoryDto;
import com.lostandfound.dto.LostItemRequest;
import com.lostandfound.dto.LostItemResponse;
import com.lostandfound.dto.UserDto;
import com.lostandfound.entity.*;
import com.lostandfound.exception.BadRequestException;
import com.lostandfound.exception.ResourceNotFoundException;
import com.lostandfound.repository.CategoryRepository;
import com.lostandfound.repository.FoundItemRepository;
import com.lostandfound.repository.LostItemRepository;
import com.lostandfound.repository.NotificationRepository;
import com.lostandfound.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.criteria.Predicate;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class LostItemService {

    private final LostItemRepository lostItemRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final FoundItemRepository foundItemRepository;
    private final NotificationRepository notificationRepository;

    @Autowired
    public LostItemService(LostItemRepository lostItemRepository,
                           UserRepository userRepository,
                           CategoryRepository categoryRepository,
                           FoundItemRepository foundItemRepository,
                           NotificationRepository notificationRepository) {
        this.lostItemRepository = lostItemRepository;
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.foundItemRepository = foundItemRepository;
        this.notificationRepository = notificationRepository;
    }

    @Transactional
    public LostItemResponse reportLostItem(String userEmail, LostItemRequest request) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + request.getCategoryId()));

        LostItem lostItem = LostItem.builder()
                .user(user)
                .category(category)
                .itemName(request.getItemName())
                .description(request.getDescription())
                .brand(request.getBrand())
                .color(request.getColor())
                .dateLost(request.getDateLost())
                .locationLost(request.getLocationLost())
                .rewardAmount(request.getRewardAmount())
                .contactDetails(request.getContactDetails())
                .status("PENDING_APPROVAL")
                .build();

        if (request.getImageUrls() != null) {
            List<Image> images = request.getImageUrls().stream()
                    .map(url -> Image.builder().imageUrl(url).lostItem(lostItem).build())
                    .collect(Collectors.toList());
            lostItem.setImages(images);
        }

        LostItem savedItem = lostItemRepository.save(lostItem);

        // Run matching engine asynchronously or immediately for notifications
        runMatchingEngine(savedItem);

        return convertToResponseDto(savedItem);
    }

    @Transactional(readOnly = true)
    public Page<LostItemResponse> searchLostItems(
            String name, Long categoryId, String brand, String color,
            String location, LocalDate date, String status, Pageable pageable) {

        Specification<LostItem> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (name != null && !name.isBlank()) {
                String searchPattern = "%" + name.toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("itemName")), searchPattern),
                        cb.like(cb.lower(root.get("description")), searchPattern)
                ));
            }
            if (categoryId != null) {
                predicates.add(cb.equal(root.get("category").get("id"), categoryId));
            }
            if (brand != null && !brand.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("brand")), "%" + brand.toLowerCase() + "%"));
            }
            if (color != null && !color.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("color")), color.toLowerCase()));
            }
            if (location != null && !location.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("locationLost")), "%" + location.toLowerCase() + "%"));
            }
            if (date != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("dateLost"), date));
            }
            if (status != null && !status.isBlank()) {
                predicates.add(cb.equal(root.get("status"), status));
            } else {
                // By default for non-admins, show only approved / recovered
                predicates.add(cb.notEqual(root.get("status"), "REJECTED"));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        return lostItemRepository.findAll(spec, pageable).map(this::convertToResponseDto);
    }

    @Transactional(readOnly = true)
    public LostItemResponse getLostItemById(Long id) {
        LostItem item = lostItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lost item report not found with ID: " + id));
        return convertToResponseDto(item);
    }

    @Transactional
    public LostItemResponse updateLostItem(Long id, String email, LostItemRequest request) {
        LostItem item = lostItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lost item report not found"));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Only owner or Admin can modify
        if (!item.getUser().getId().equals(user.getId()) && !"ROLE_ADMIN".equals(user.getRole().getName())) {
            throw new BadRequestException("Unauthorized to modify this report");
        }

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        item.setItemName(request.getItemName());
        item.setCategory(category);
        item.setDescription(request.getDescription());
        item.setBrand(request.getBrand());
        item.setColor(request.getColor());
        item.setDateLost(request.getDateLost());
        item.setLocationLost(request.getLocationLost());
        item.setRewardAmount(request.getRewardAmount());
        item.setContactDetails(request.getContactDetails());

        if (request.getImageUrls() != null) {
            item.getImages().clear();
            List<Image> newImages = request.getImageUrls().stream()
                    .map(url -> Image.builder().imageUrl(url).lostItem(item).build())
                    .collect(Collectors.toList());
            item.getImages().addAll(newImages);
        }

        return convertToResponseDto(lostItemRepository.save(item));
    }

    @Transactional
    public void deleteLostItem(Long id, String email) {
        LostItem item = lostItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Report not found"));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!item.getUser().getId().equals(user.getId()) && !"ROLE_ADMIN".equals(user.getRole().getName())) {
            throw new BadRequestException("Unauthorized to delete this report");
        }

        lostItemRepository.delete(item);
    }

    @Transactional
    public LostItemResponse markAsRecovered(Long id, String email) {
        LostItem item = lostItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Report not found"));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!item.getUser().getId().equals(user.getId()) && !"ROLE_ADMIN".equals(user.getRole().getName())) {
            throw new BadRequestException("Unauthorized to modify this report");
        }

        item.setStatus("RECOVERED");
        return convertToResponseDto(lostItemRepository.save(item));
    }

    @Transactional(readOnly = true)
    public List<LostItemResponse> getMyLostReports(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return lostItemRepository.findByUserOrderByCreatedAtDesc(user).stream()
                .map(this::convertToResponseDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<LostItemResponse> getMatches(Long id) {
        LostItem item = lostItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lost item report not found"));

        // Match based on category, brand (partial matching) or color
        Specification<FoundItem> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("category").get("id"), item.getCategory().getId()));
            predicates.add(cb.equal(root.get("status"), "APPROVED"));
            
            List<Predicate> fuzzyMatches = new ArrayList<>();
            if (item.getBrand() != null && !item.getBrand().isBlank()) {
                fuzzyMatches.add(cb.like(cb.lower(root.get("brand")), "%" + item.getBrand().toLowerCase() + "%"));
            }
            if (item.getColor() != null && !item.getColor().isBlank()) {
                fuzzyMatches.add(cb.equal(cb.lower(root.get("color")), item.getColor().toLowerCase()));
            }
            String searchPattern = "%" + item.getItemName().split(" ")[0].toLowerCase() + "%";
            fuzzyMatches.add(cb.like(cb.lower(root.get("itemName")), searchPattern));

            predicates.add(cb.or(fuzzyMatches.toArray(new Predicate[0])));
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        return foundItemRepository.findAll(spec).stream()
                .map(this::convertToLostMatchDto)
                .collect(Collectors.toList());
    }

    private void runMatchingEngine(LostItem lostItem) {
        // Query matching found items
        Specification<FoundItem> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("category").get("id"), lostItem.getCategory().getId()));
            predicates.add(cb.equal(root.get("status"), "APPROVED"));
            
            List<Predicate> fuzzyMatches = new ArrayList<>();
            if (lostItem.getBrand() != null && !lostItem.getBrand().isBlank()) {
                fuzzyMatches.add(cb.like(cb.lower(root.get("brand")), "%" + lostItem.getBrand().toLowerCase() + "%"));
            }
            if (lostItem.getColor() != null && !lostItem.getColor().isBlank()) {
                fuzzyMatches.add(cb.equal(cb.lower(root.get("color")), lostItem.getColor().toLowerCase()));
            }
            fuzzyMatches.add(cb.like(cb.lower(root.get("itemName")), "%" + lostItem.getItemName().split(" ")[0].toLowerCase() + "%"));

            predicates.add(cb.or(fuzzyMatches.toArray(new Predicate[0])));
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        List<FoundItem> matches = foundItemRepository.findAll(spec);
        if (!matches.isEmpty()) {
            // Save notification for user
            Notification notification = Notification.builder()
                    .user(lostItem.getUser())
                    .title("Matching Found Items Suggested")
                    .message("We found " + matches.size() + " items matching your lost '" + lostItem.getItemName() + "' report. Please view details!")
                    .type("MATCH_FOUND")
                    .build();
            notificationRepository.save(notification);
        }
    }

    private LostItemResponse convertToResponseDto(LostItem item) {
        return LostItemResponse.builder()
                .id(item.getId())
                .user(convertToUserDto(item.getUser()))
                .category(convertToCategoryDto(item.getCategory()))
                .itemName(item.getItemName())
                .description(item.getDescription())
                .brand(item.getBrand())
                .color(item.getColor())
                .dateLost(item.getDateLost())
                .locationLost(item.getLocationLost())
                .rewardAmount(item.getRewardAmount())
                .contactDetails(item.getContactDetails())
                .status(item.getStatus())
                .createdAt(item.getCreatedAt())
                .imageUrls(item.getImages().stream().map(image -> image.getImageUrl()).collect(Collectors.toList()))
                .build();
    }

    private LostItemResponse convertToLostMatchDto(FoundItem match) {
        return LostItemResponse.builder()
                .id(match.getId()) // Use found item id mapped back
                .user(convertToUserDto(match.getUser()))
                .category(convertToCategoryDto(match.getCategory()))
                .itemName(match.getItemName())
                .description(match.getDescription())
                .brand(match.getBrand())
                .color(match.getColor())
                .dateLost(match.getDateFound()) // Map date found
                .locationLost(match.getFoundLocation()) // Map found location
                .contactDetails(match.getContactDetails())
                .status(match.getStatus())
                .createdAt(match.getCreatedAt())
                .imageUrls(match.getImages().stream().map(image -> image.getImageUrl()).collect(Collectors.toList()))
                .build();
    }

    private UserDto convertToUserDto(User user) {
        return UserDto.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .role(user.getRole().getName())
                .status(user.getStatus())
                .createdAt(user.getCreatedAt())
                .build();
    }

    private CategoryDto convertToCategoryDto(Category category) {
        return CategoryDto.builder()
                .id(category.getId())
                .name(category.getName())
                .icon(category.getIcon())
                .description(category.getDescription())
                .build();
    }
}
