package com.lostandfound.dto;

import lombok.*;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardStatsResponse {
    
    // Administrative Statistics
    private Long totalUsers;
    private Long totalLostItems;
    private Long totalFoundItems;
    private Long pendingApprovals;
    private Long successfulReturns;

    // User-specific Statistics
    private Long userLostItems;
    private Long userFoundItems;
    private Long userPendingClaims;
    private Long unreadNotifications;

    // Analytics and Chart Data mappings
    private Map<String, Long> categoryWiseReports;
    private Map<String, Long> monthlyReports;
    private Map<String, Long> statusWiseReports;
}
