package com.lostandfound.dto;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LostItemResponse {
    private Long id;
    private UserDto user;
    private CategoryDto category;
    private String itemName;
    private String description;
    private String brand;
    private String color;
    private LocalDate dateLost;
    private String locationLost;
    private BigDecimal rewardAmount;
    private String contactDetails;
    private String status;
    private LocalDateTime createdAt;
    private List<String> imageUrls;
}
