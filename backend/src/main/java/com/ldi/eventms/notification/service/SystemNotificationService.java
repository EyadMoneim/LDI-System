package com.ldi.eventms.notification.service;

import com.ldi.eventms.notification.dto.SystemNotificationDTO;
import com.ldi.eventms.notification.model.SystemNotification;
import com.ldi.eventms.notification.repository.SystemNotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SystemNotificationService {

    private final SystemNotificationRepository repository;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional(readOnly = true)
    public List<SystemNotificationDTO> getRecentNotifications() {
        return repository.findTop50ByOrderByTimestampDesc().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public void createAndBroadcast(String title, String message, String type, String eventType, String context) {
        SystemNotification notification = SystemNotification.builder()
                .title(title)
                .message(message)
                .type(type)
                .eventType(eventType)
                .context(context)
                .timestamp(LocalDateTime.now())
                .isRead(false)
                .build();
        
        SystemNotification saved = repository.save(notification);
        
        SystemNotificationDTO dto = toDTO(saved);
        messagingTemplate.convertAndSend("/topic/notifications", dto);
    }

    @Transactional
    public void markAllAsRead() {
        List<SystemNotification> unread = repository.findAll().stream()
                .filter(n -> !n.isRead())
                .collect(Collectors.toList());
        
        unread.forEach(n -> n.setRead(true));
        repository.saveAll(unread);
    }

    private SystemNotificationDTO toDTO(SystemNotification notification) {
        return SystemNotificationDTO.builder()
                .id(notification.getId())
                .title(notification.getTitle())
                .message(notification.getMessage())
                .type(notification.getType())
                .eventType(notification.getEventType())
                .isRead(notification.isRead())
                .timestamp(notification.getTimestamp())
                .context(notification.getContext())
                .build();
    }
}
