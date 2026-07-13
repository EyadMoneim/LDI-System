package com.ldi.eventms.room.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RoomOccupantDTO {
    private Long participantId;
    private String fullName;
    private String uniqueCode;
    private String university;
    private LocalDateTime assignedAt;
}
