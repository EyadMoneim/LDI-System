package com.ldi.eventms.notification.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class SystemNotificationDTO {
    private Long id;
    private String title;
    private String message;
    private String type;
    private String eventType;
    private boolean isRead;
    private LocalDateTime timestamp;
    private String context;
}
