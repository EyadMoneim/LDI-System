package com.ldi.eventms.participant.mapper;

import com.ldi.eventms.participant.dto.ParticipantDTO;
import com.ldi.eventms.participant.model.Participant;

public class ParticipantMapper {

    private ParticipantMapper() {}

    public static ParticipantDTO toDTO(Participant participant) {
        if (participant == null) return null;
        
        return ParticipantDTO.builder()
                .id(participant.getId())
                .uniqueCode(participant.getUniqueCode())
                .fullName(participant.getFullName())
                .gender(participant.getGender())
                .nationalId(participant.getNationalId())
                .email(participant.getEmail())
                .mobileNumber(participant.getMobileNumber())
                .university(participant.getUniversity())
                .participantRole(participant.getParticipantRole())
                .assignedNumber(participant.getAssignedNumber())
                .checkedIn(participant.isCheckedIn())
                .checkedInAt(participant.getCheckedInAt())
                .active(participant.isActive())
                .createdAt(participant.getCreatedAt())
                .build();
    }
}
