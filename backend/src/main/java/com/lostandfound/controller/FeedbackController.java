package com.lostandfound.controller;

import com.lostandfound.dto.FeedbackRequest;
import com.lostandfound.entity.Feedback;
import com.lostandfound.service.FeedbackService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/feedback")
public class FeedbackController {

    private final FeedbackService feedbackService;

    @Autowired
    public FeedbackController(FeedbackService feedbackService) {
        this.feedbackService = feedbackService;
    }

    @PostMapping
    public ResponseEntity<Map<String, String>> submitFeedback(
            @Valid @RequestBody FeedbackRequest request, Principal principal) {
        String email = principal != null ? principal.getName() : null;
        feedbackService.submitFeedback(request, email);
        return ResponseEntity.ok(Map.of("message", "Thank you! Your feedback has been received."));
    }

    @GetMapping
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<List<Feedback>> getAllFeedback() {
        return ResponseEntity.ok(feedbackService.getAllFeedback());
    }
}
