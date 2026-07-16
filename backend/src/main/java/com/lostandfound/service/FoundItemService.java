package com.lostandfound.service;

import com.lostandfound.dto.CategoryDto;
import com.lostandfound.dto.FoundItemRequest;
import com.lostandfound.dto.FoundItemResponse;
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
public class FoundItemService {

    private final FoundItemRepository foundItemRepository;
    private final LostItemRepository lostItemRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final NotificationRepository notificationRepository;

    @Autowired
    public FoundItemService(FoundItemRepository foundItemRepository,
                            LostItemRepository lostItemRepository,
                            UserRepository userRepository,
                            CategoryRepository categoryRepository,
                            NotificationRepository notificationRepository) {
        this.foundItemRepository = foundItemRepository;
        this.lostItemRepository = lostItemRepository;
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.notificationRepository = notificationRepository;
    }

    @Transactional
    public FoundItemResponse reportFoundItem(String userEmail, FoundItemRequest request) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + request.getCategoryId()));

        FoundItem foundItem = FoundItem.builder()
                .user(user)
                .category(category)
                .itemName(request.getItemName())
                .description(request.getDescription())
                .brand(request.getBrand())
                .color(request.getColor())
                .dateFound(request.getDateFound())
                .foundLocation(request.getFoundLocation())
                .contactDetails(request.getContactDetails())
                .status("PENDING_APPROVAL")
                .build();

        if (request.getImageUrls() != null) {
            List<Image> images = request.getImageUrls().stream()
                    .map(url -> Image.builder().imageUrl(url).foundItem(foundItem).build())
                    .collect(Collectors.toList());
            foundItem.setImages(images);
        }

        FoundItem savedItem = foundItemRepository.save(foundItem);

        // Run match suggestions notify to potential owners
        notifyPotentialOwners(savedItem);

        return convertToResponseDto(savedItem);
    }

    @Transactional(readOnly = true)
    public Page<FoundItemResponse> searchFoundItems(
            String name, Long categoryId, String brand, String color,
            String location, LocalDate date, String status, Pageable pageable) {

        Specification<FoundItem> spec = (root, query, cb) -> {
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
                predicates.add(cb.like(cb.lower(root.get("foundLocation")), "%" + location.toLowerCase() + "%"));
            }
            if (date != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("dateFound"), date));
            }
            if (status != null && !status.isBlank()) {
                predicates.add(cb.equal(root.get("status"), status));
            } else {
                predicates.add(cb.notEqual(root.get("status"), "REJECTED"));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        return foundItemRepository.findAll(spec, pageable).map(this::convertToResponseDto);
    }

    @Transactional(readOnly = true)
    public FoundItemResponse getFoundItemById(Long id) {
        FoundItem item = foundItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Found item report not found with ID: " + id));
        return convertToResponseDto(item);
    }

    @Transactional
    public FoundItemResponse updateFoundItem(Long id, String email, FoundItemRequest request) {
        FoundItem item = foundItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Found item report not found"));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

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
        item.setDateFound(request.getDateFound());
        item.setFoundLocation(request.getFoundLocation());
        item.setContactDetails(request.getContactDetails());

        if (request.getImageUrls() != null) {
            item.getImages().clear();
            List<Image> newImages = request.getImageUrls().stream()
                    .map(url -> Image.builder().imageUrl(url).foundItem(item).build())
                    .collect(Collectors.toList());
            item.getImages().addAll(newImages);
        }

        return convertToResponseDto(foundItemRepository.save(item));
    }

    @Transactional
    public void deleteFoundItem(Long id, String email) {
        FoundItem item = foundItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Report not found"));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!item.getUser().getId().equals(user.getId()) && !"ROLE_ADMIN".equals(user.getRole().getName())) {
            throw new BadRequestException("Unauthorized to delete this report");
        }

        foundItemRepository.delete(item);
    }

    @Transactional
    public FoundItemResponse markAsReturned(Long id, String email) {
        FoundItem item = foundItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Report not found"));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!item.getUser().getId().equals(user.getId()) && !"ROLE_ADMIN".equals(user.getRole().getName())) {
            throw new BadRequestException("Unauthorized to modify this report");
        }

        item.setStatus("RETURNED");
        return convertToResponseDto(foundItemRepository.save(item));
    }

    @Transactional(readOnly = true)
    public List<FoundItemResponse> getMyFoundReports(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return foundItemRepository.findByUserOrderByCreatedAtDesc(user).stream()
                .map(this::convertToResponseDto)
                .collect(Collectors.toList());
    }

    private void notifyPotentialOwners(FoundItem foundItem) {
        // Query matching lost items
        Specification<LostItem> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("category").get("id"), foundItem.getCategory().getId()));
            predicates.add(cb.equal(root.get("status"), "APPROVED"));

            List<Predicate> fuzzyMatches = new ArrayList<>();
            if (foundItem.getBrand() != null && !foundItem.getBrand().isBlank()) {
                fuzzyMatches.add(cb.like(cb.lower(root.get("brand")), "%" + foundItem.getBrand().toLowerCase() + "%"));
            }
            if (foundItem.getColor() != null && !foundItem.getColor().isBlank()) {
                fuzzyMatches.add(cb.equal(cb.lower(root.get("color")), foundItem.getColor().toLowerCase()));
            }
            fuzzyMatches.add(cb.like(cb.lower(root.get("itemName")), "%" + foundItem.getItemName().split(" ")[0].toLowerCase() + "%"));

            predicates.add(cb.or(fuzzyMatches.toArray(new Predicate[0])));
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        List<LostItem> matches = lostItemRepository.findAll(spec);
        for (LostItem lostItem : matches) {
            Notification notification = Notification.builder()
                    .user(lostItem.getUser())
                    .title("Matching Found Item Reported")
                    .message("A found item matching your lost '" + lostItem.getItemName() + "' has been reported. Please check it out!")
                    .type("MATCH_FOUND")
                    .build();
            notificationRepository.save(notification);
        }
    }

    private FoundItemResponse convertToResponseDto(FoundItem item) {
        return FoundItemResponse.builder()
                .id(item.getId())
                .user(convertToUserDto(item.getUser()))
                .category(convertToCategoryDto(item.getCategory()))
                .itemName(item.getItemName())
                .description(item.getDescription())
                .brand(item.getBrand())
                .color(item.getColor())
                .dateFound(item.getDateFound())
                .foundLocation(item.getFoundLocation())
                .contactDetails(item.getContactDetails())
                .status(item.getStatus())
                .createdAt(item.getCreatedAt())
                .imageUrls(item.getImages().stream().map(image -> image.getImageUrl()).collect(Collectors.toList()))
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
