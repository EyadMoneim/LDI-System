package com.ldi.eventms.participant.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ParticipantDTO {
    private Long id;
    private String uniqueCode;
    private String fullName;
    private String gender;
    private String nationalId;
    private String email;
    private String mobileNumber;
    private String university;
    private String participantRole;
    private Integer assignedNumber;
    private com.ldi.eventms.room.dto.RoomDTO room;
    private boolean checkedIn;
    private LocalDateTime checkedInAt;
    private boolean active;
    private LocalDateTime createdAt;
}
