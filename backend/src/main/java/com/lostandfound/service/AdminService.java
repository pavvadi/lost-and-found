package com.lostandfound.service;

import com.lostandfound.dto.DashboardStatsResponse;
import com.lostandfound.dto.UserDto;
import com.lostandfound.entity.*;
import com.lostandfound.exception.BadRequestException;
import com.lostandfound.exception.ResourceNotFoundException;
import com.lostandfound.repository.*;
import com.lostandfound.util.ReportExporter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayInputStream;
import java.time.format.TextStyle;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final LostItemRepository lostItemRepository;
    private final FoundItemRepository foundItemRepository;
    private final ClaimRepository claimRepository;
    private final NotificationRepository notificationRepository;
    private final CategoryRepository categoryRepository;

    @Autowired
    public AdminService(UserRepository userRepository,
                        LostItemRepository lostItemRepository,
                        FoundItemRepository foundItemRepository,
                        ClaimRepository claimRepository,
                        NotificationRepository notificationRepository,
                        CategoryRepository categoryRepository) {
        this.userRepository = userRepository;
        this.lostItemRepository = lostItemRepository;
        this.foundItemRepository = foundItemRepository;
        this.claimRepository = claimRepository;
        this.notificationRepository = notificationRepository;
        this.categoryRepository = categoryRepository;
    }

    @Transactional(readOnly = true)
    public DashboardStatsResponse getDashboardStats(String email) {
        User requester = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        long totalUsers = userRepository.count();
        long totalLost = lostItemRepository.count();
        long totalFound = foundItemRepository.count();
        long pendingApprovals = lostItemRepository.countByStatus("PENDING_APPROVAL") + foundItemRepository.countByStatus("PENDING_APPROVAL");
        long successfulReturns = claimRepository.countByStatus("APPROVED") + lostItemRepository.countByStatus("RECOVERED") + foundItemRepository.countByStatus("RETURNED");

        // Analytics maps
        Map<String, Long> categoryWise = new HashMap<>();
        List<Category> categories = categoryRepository.findAll();
        List<LostItem> allLost = lostItemRepository.findAll();
        List<FoundItem> allFound = foundItemRepository.findAll();

        for (Category cat : categories) {
            long count = allLost.stream().filter(i -> i.getCategory().getId().equals(cat.getId())).count()
                    + allFound.stream().filter(i -> i.getCategory().getId().equals(cat.getId())).count();
            categoryWise.put(cat.getName(), count);
        }

        Map<String, Long> monthlyReports = new LinkedHashMap<>();
        // Group by month
        for (LostItem item : allLost) {
            String month = item.getCreatedAt().getMonth().getDisplayName(TextStyle.FULL, Locale.ENGLISH);
            monthlyReports.put(month, monthlyReports.getOrDefault(month, 0L) + 1);
        }
        for (FoundItem item : allFound) {
            String month = item.getCreatedAt().getMonth().getDisplayName(TextStyle.FULL, Locale.ENGLISH);
            monthlyReports.put(month, monthlyReports.getOrDefault(month, 0L) + 1);
        }

        Map<String, Long> statusWise = Map.of(
                "Pending Approvals", pendingApprovals,
                "Approved Listing", allLost.stream().filter(i -> "APPROVED".equals(i.getStatus())).count() + allFound.stream().filter(i -> "APPROVED".equals(i.getStatus())).count(),
                "Recovered/Returned", successfulReturns
        );

        // Fetch User specific metrics
        long userLost = allLost.stream().filter(i -> i.getUser().getId().equals(requester.getId())).count();
        long userFound = allFound.stream().filter(i -> i.getUser().getId().equals(requester.getId())).count();
        long userClaims = claimRepository.findByClaimantOrderByCreatedAtDesc(requester).stream().filter(c -> "PENDING".equals(c.getStatus())).count();
        long userUnreadNotif = notificationRepository.countByUserAndIsRead(requester, false);

        return DashboardStatsResponse.builder()
                .totalUsers(totalUsers)
                .totalLostItems(totalLost)
                .totalFoundItems(totalFound)
                .pendingApprovals(pendingApprovals)
                .successfulReturns(successfulReturns)
                .userLostItems(userLost)
                .userFoundItems(userFound)
                .userPendingClaims(userClaims)
                .unreadNotifications(userUnreadNotif)
                .categoryWiseReports(categoryWise)
                .monthlyReports(monthlyReports)
                .statusWiseReports(statusWise)
                .build();
    }

    @Transactional(readOnly = true)
    public List<UserDto> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::convertToUserDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public UserDto updateUserStatus(Long userId, String status) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!"ACTIVE".equals(status) && !"BANNED".equals(status)) {
            throw new BadRequestException("Invalid status: " + status);
        }

        user.setStatus(status);
        return convertToUserDto(userRepository.save(user));
    }

    @Transactional
    public void verifyItem(String type, Long id, String status) {
        if (!"APPROVED".equals(status) && !"REJECTED".equals(status)) {
            throw new BadRequestException("Invalid approval status");
        }

        if ("lost".equalsIgnoreCase(type)) {
            LostItem item = lostItemRepository.findById(id)
                    .orElseThrow(() -> new ResourceNotFoundException("Lost item report not found"));
            item.setStatus(status);
            lostItemRepository.save(item);

            // Notify reporter
            Notification notification = Notification.builder()
                    .user(item.getUser())
                    .title("Report Status Update")
                    .message("Your lost item report '" + item.getItemName() + "' has been " + status.toLowerCase() + " by administrators.")
                    .type("REPORT_STATUS")
                    .build();
            notificationRepository.save(notification);

        } else if ("found".equalsIgnoreCase(type)) {
            FoundItem item = foundItemRepository.findById(id)
                    .orElseThrow(() -> new ResourceNotFoundException("Found item report not found"));
            item.setStatus(status);
            foundItemRepository.save(item);

            // Notify reporter
            Notification notification = Notification.builder()
                    .user(item.getUser())
                    .title("Report Status Update")
                    .message("Your found item report '" + item.getItemName() + "' has been " + status.toLowerCase() + " by administrators.")
                    .type("REPORT_STATUS")
                    .build();
            notificationRepository.save(notification);
        } else {
            throw new BadRequestException("Invalid item type");
        }
    }

    @Transactional(readOnly = true)
    public ByteArrayInputStream getPdfReport() {
        List<LostItem> lostItems = lostItemRepository.findAll();
        List<FoundItem> foundItems = foundItemRepository.findAll();
        return ReportExporter.exportPdf(lostItems, foundItems);
    }

    @Transactional(readOnly = true)
    public String getCsvReport() {
        List<LostItem> lostItems = lostItemRepository.findAll();
        List<FoundItem> foundItems = foundItemRepository.findAll();
        return ReportExporter.exportCsv(lostItems, foundItems);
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
}
