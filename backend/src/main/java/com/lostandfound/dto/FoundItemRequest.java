package com.lostandfound.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FoundItemRequest {

    @NotBlank(message = "Item name is required")
    private String itemName;

    @NotNull(message = "Category is required")
    private Long categoryId;

    private String description;

    private String brand;

    private String color;

    @NotNull(message = "Date found is required")
    private LocalDate dateFound;

    @NotBlank(message = "Found location is required")
    private String foundLocation;

    @NotBlank(message = "Contact details are required")
    private String contactDetails;

    private List<String> imageUrls;
}
