package com.lostandfound.service;

import com.lostandfound.dto.FeedbackRequest;
import com.lostandfound.entity.Feedback;
import com.lostandfound.entity.User;
import com.lostandfound.repository.FeedbackRepository;
import com.lostandfound.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class FeedbackService {

    private final FeedbackRepository feedbackRepository;
    private final UserRepository userRepository;

    @Autowired
    public FeedbackService(FeedbackRepository feedbackRepository, UserRepository userRepository) {
        this.feedbackRepository = feedbackRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public void submitFeedback(FeedbackRequest request, String userEmail) {
        User user = null;
        if (userEmail != null) {
            user = userRepository.findByEmail(userEmail).orElse(null);
        }

        Feedback feedback = Feedback.builder()
                .user(user)
                .name(user != null ? user.getFullName() : request.getName())
                .email(user != null ? user.getEmail() : request.getEmail())
                .message(request.getMessage())
                .build();

        feedbackRepository.save(feedback);
    }

    @Transactional(readOnly = true)
    public List<Feedback> getAllFeedback() {
        return feedbackRepository.findAllByOrderByCreatedAtDesc();
    }
}
