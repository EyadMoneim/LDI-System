package com.ldi.eventms.notification.model;

import com.ldi.eventms.common.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "system_notifications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SystemNotification extends BaseEntity {

    @Column(nullable = false)
    private String title;

    @Column(nullable = false, length = 1000)
    private String message;

    @Column(nullable = false)
    private String type; // INFO, SUCCESS, WARNING, ERROR

    @Column(name = "event_type")
    private String eventType; // SCAN, ACTIVITY_START, ACTIVITY_ADDED, ROOM_UPDATE

    @Column(name = "is_read")
    @Builder.Default
    private boolean isRead = false;

    @Column(nullable = false)
    private LocalDateTime timestamp;

    private String context; // Can store related ID or context string
}
