package com.lostandfound.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LostItemRequest {

    @NotBlank(message = "Item name is required")
    private String itemName;

    @NotNull(message = "Category is required")
    private Long categoryId;

    private String description;

    private String brand;

    private String color;

    @NotNull(message = "Date lost is required")
    private LocalDate dateLost;

    @NotBlank(message = "Location lost is required")
    private String locationLost;

    private BigDecimal rewardAmount;

    @NotBlank(message = "Contact details are required")
    private String contactDetails;

    private List<String> imageUrls;
}
