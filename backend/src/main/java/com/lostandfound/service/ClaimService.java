package com.lostandfound.service;

import com.lostandfound.dto.CategoryDto;
import com.lostandfound.dto.ClaimRequest;
import com.lostandfound.dto.ClaimResponse;
import com.lostandfound.dto.FoundItemResponse;
import com.lostandfound.dto.UserDto;
import com.lostandfound.entity.*;
import com.lostandfound.exception.BadRequestException;
import com.lostandfound.exception.ResourceNotFoundException;
import com.lostandfound.repository.ClaimRepository;
import com.lostandfound.repository.FoundItemRepository;
import com.lostandfound.repository.NotificationRepository;
import com.lostandfound.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ClaimService {

    private final ClaimRepository claimRepository;
    private final FoundItemRepository foundItemRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;

    @Autowired
    public ClaimService(ClaimRepository claimRepository,
                        FoundItemRepository foundItemRepository,
                        UserRepository userRepository,
                        NotificationRepository notificationRepository) {
        this.claimRepository = claimRepository;
        this.foundItemRepository = foundItemRepository;
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
    }

    @Transactional
    public ClaimResponse submitClaim(String userEmail, ClaimRequest request) {
        User claimant = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        FoundItem foundItem = foundItemRepository.findById(request.getFoundItemId())
                .orElseThrow(() -> new ResourceNotFoundException("Found item report not found"));

        if (foundItem.getUser().getId().equals(claimant.getId())) {
            throw new BadRequestException("You cannot claim an item you reported yourself");
        }

        if (claimRepository.existsByFoundItemAndClaimant(foundItem, claimant)) {
            throw new BadRequestException("You have already submitted a claim request for this item");
        }

        Claim claim = Claim.builder()
                .foundItem(foundItem)
                .claimant(claimant)
                .proofDescription(request.getProofDescription())
                .status("PENDING")
                .build();

        if (request.getImageUrls() != null) {
            List<Image> images = request.getImageUrls().stream()
                    .map(url -> Image.builder().imageUrl(url).claim(claim).build())
                    .collect(Collectors.toList());
            claim.setImages(images);
        }

        Claim savedClaim = claimRepository.save(claim);

        // Notify the finder (owner of found report)
        Notification notifyFinder = Notification.builder()
                .user(foundItem.getUser())
                .title("New Claim Request Submitted")
                .message("A user has claimed your found item '" + foundItem.getItemName() + "'. Please review the ownership proof.")
                .type("CLAIM_REQUEST")
                .build();
        notificationRepository.save(notifyFinder);

        return convertToResponseDto(savedClaim);
    }

    @Transactional
    public ClaimResponse approveClaim(Long id, String email) {
        Claim claim = claimRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Claim not found"));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        FoundItem item = claim.getFoundItem();
        // Check permissions: only finder or Admin can approve claims
        if (!item.getUser().getId().equals(user.getId()) && !"ROLE_ADMIN".equals(user.getRole().getName())) {
            throw new BadRequestException("Unauthorized to review this claim");
        }

        claim.setStatus("APPROVED");
        claim.setReviewedAt(LocalDateTime.now());
        claimRepository.save(claim);

        // Mark the found item as returned/recovered
        item.setStatus("RETURNED");
        foundItemRepository.save(item);

        // Auto reject other claims on the same item
        List<Claim> otherClaims = claimRepository.findByFoundItemOrderByCreatedAtDesc(item);
        for (Claim c : otherClaims) {
            if (!c.getId().equals(claim.getId()) && "PENDING".equals(c.getStatus())) {
                c.setStatus("REJECTED");
                c.setReviewedAt(LocalDateTime.now());
                claimRepository.save(c);

                // Notify other claimants of rejection
                Notification rejectNotify = Notification.builder()
                        .user(c.getClaimant())
                        .title("Claim Request Rejected")
                        .message("Your claim for found item '" + item.getItemName() + "' was rejected because another claim was approved.")
                        .type("REPORT_STATUS")
                        .build();
                notificationRepository.save(rejectNotify);
            }
        }

        // Notify claimant of approval
        Notification approveNotify = Notification.builder()
                .user(claim.getClaimant())
                .title("Claim Request Approved!")
                .message("Your claim for '" + item.getItemName() + "' has been approved. You can contact the finder at: " + item.getContactDetails())
                .type("REPORT_STATUS")
                .build();
        notificationRepository.save(approveNotify);

        return convertToResponseDto(claim);
    }

    @Transactional
    public ClaimResponse rejectClaim(Long id, String email) {
        Claim claim = claimRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Claim not found"));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        FoundItem item = claim.getFoundItem();
        if (!item.getUser().getId().equals(user.getId()) && !"ROLE_ADMIN".equals(user.getRole().getName())) {
            throw new BadRequestException("Unauthorized to review this claim");
        }

        claim.setStatus("REJECTED");
        claim.setReviewedAt(LocalDateTime.now());
        claimRepository.save(claim);

        // Notify claimant of rejection
        Notification rejectNotify = Notification.builder()
                .user(claim.getClaimant())
                .title("Claim Request Rejected")
                .message("Your claim for found item '" + item.getItemName() + "' has been rejected.")
                .type("REPORT_STATUS")
                .build();
        notificationRepository.save(rejectNotify);

        return convertToResponseDto(claim);
    }

    @Transactional(readOnly = true)
    public List<ClaimResponse> getMyClaims(String email) {
        User claimant = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return claimRepository.findByClaimantOrderByCreatedAtDesc(claimant).stream()
                .map(this::convertToResponseDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ClaimResponse> getItemClaims(Long itemId, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        FoundItem item = foundItemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Found item not found"));

        if (!item.getUser().getId().equals(user.getId()) && !"ROLE_ADMIN".equals(user.getRole().getName())) {
            throw new BadRequestException("Unauthorized to view claims for this item");
        }

        return claimRepository.findByFoundItemOrderByCreatedAtDesc(item).stream()
                .map(this::convertToResponseDto)
                .collect(Collectors.toList());
    }

    private ClaimResponse convertToResponseDto(Claim claim) {
        return ClaimResponse.builder()
                .id(claim.getId())
                .foundItem(convertToFoundItemResponse(claim.getFoundItem()))
                .claimant(convertToUserDto(claim.getClaimant()))
                .proofDescription(claim.getProofDescription())
                .status(claim.getStatus())
                .createdAt(claim.getCreatedAt())
                .reviewedAt(claim.getReviewedAt())
                .imageUrls(claim.getImages().stream().map(image -> image.getImageUrl()).collect(Collectors.toList()))
                .build();
    }

    private FoundItemResponse convertToFoundItemResponse(FoundItem item) {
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
