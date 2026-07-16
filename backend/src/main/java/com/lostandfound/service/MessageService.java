package com.lostandfound.service;

import com.lostandfound.dto.MessageRequest;
import com.lostandfound.dto.MessageResponse;
import com.lostandfound.dto.UserDto;
import com.lostandfound.entity.Message;
import com.lostandfound.entity.User;
import com.lostandfound.exception.ResourceNotFoundException;
import com.lostandfound.repository.MessageRepository;
import com.lostandfound.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class MessageService {

    private final MessageRepository messageRepository;
    private final UserRepository userRepository;

    @Autowired
    public MessageService(MessageRepository messageRepository, UserRepository userRepository) {
        this.messageRepository = messageRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public MessageResponse sendMessage(String senderEmail, MessageRequest request) {
        User sender = userRepository.findByEmail(senderEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Sender not found"));

        User receiver = userRepository.findById(request.getReceiverId())
                .orElseThrow(() -> new ResourceNotFoundException("Receiver not found with ID: " + request.getReceiverId()));

        Message message = Message.builder()
                .sender(sender)
                .receiver(receiver)
                .content(request.getContent())
                .build();

        Message savedMessage = messageRepository.save(message);
        return convertToDto(savedMessage);
    }

    @Transactional(readOnly = true)
    public List<MessageResponse> getChatHistory(String email, Long partnerId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        User partner = userRepository.findById(partnerId)
                .orElseThrow(() -> new ResourceNotFoundException("Chat partner not found"));

        return messageRepository.findChatHistory(user, partner).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<UserDto> getActiveChatPartners(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return messageRepository.findActiveChatPartners(user.getId()).stream()
                .map(this::convertToUserDto)
                .collect(Collectors.toList());
    }

    private MessageResponse convertToDto(Message message) {
        return MessageResponse.builder()
                .id(message.getId())
                .sender(convertToUserDto(message.getSender()))
                .receiver(convertToUserDto(message.getReceiver()))
                .content(message.getContent())
                .createdAt(message.getCreatedAt())
                .build();
    }

    private UserDto convertToUserDto(User user) {
        return UserDto.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .role(user.getRole().getName())
                .status(user.getStatus())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
