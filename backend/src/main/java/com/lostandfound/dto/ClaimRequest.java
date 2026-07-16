package com.lostandfound.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ClaimRequest {

    @NotNull(message = "Found item ID is required")
    private Long foundItemId;

    @NotBlank(message = "Proof of ownership description is required")
    private String proofDescription;

    private List<String> imageUrls;
}
