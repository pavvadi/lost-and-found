package com.lostandfound.controller;

import com.lostandfound.dto.MessageRequest;
import com.lostandfound.dto.MessageResponse;
import com.lostandfound.dto.UserDto;
import com.lostandfound.service.MessageService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/messages")
public class MessageController {

    private final MessageService messageService;

    @Autowired
    public MessageController(MessageService messageService) {
        this.messageService = messageService;
    }

    @PostMapping
    public ResponseEntity<MessageResponse> sendMessage(Principal principal, @Valid @RequestBody MessageRequest request) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(messageService.sendMessage(principal.getName(), request));
    }

    @GetMapping("/history/{partnerId}")
    public ResponseEntity<List<MessageResponse>> getChatHistory(@PathVariable Long partnerId, Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(messageService.getChatHistory(principal.getName(), partnerId));
    }

    @GetMapping("/contacts")
    public ResponseEntity<List<UserDto>> getActiveChatPartners(Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(messageService.getActiveChatPartners(principal.getName()));
    }
}
