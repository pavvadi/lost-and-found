package com.lostandfound.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ClaimResponse {
    private Long id;
    private FoundItemResponse foundItem;
    private UserDto claimant;
    private String proofDescription;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime reviewedAt;
    private List<String> imageUrls;
}
