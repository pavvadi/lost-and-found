package com.lostandfound.dto;

import lombok.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MessageResponse {
    private Long id;
    private UserDto sender;
    private UserDto receiver;
    private String content;
    private LocalDateTime createdAt;
}
