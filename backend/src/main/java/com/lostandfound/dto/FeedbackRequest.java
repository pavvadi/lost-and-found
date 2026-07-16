package com.lostandfound.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FeedbackRequest {
    private String name;
    private String email;

    @NotBlank(message = "Message is required")
    private String message;
}
