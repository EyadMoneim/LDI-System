package com.ldi.eventms.scan.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardUpdateEvent {
    private String eventType; // e.g. "SCAN", "ROOM_UPDATE", "ACTIVITY_UPDATE"
    private String context; // e.g. "MAIN_GATE", "LUNCH_1"
    private String participantName;
    private String participantCode;
    private boolean success;
    private String message;
    private long timestamp;
}
