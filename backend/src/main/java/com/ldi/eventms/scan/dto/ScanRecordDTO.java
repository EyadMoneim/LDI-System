package com.ldi.eventms.scan.dto;

import com.ldi.eventms.participant.dto.ParticipantDTO;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ScanRecordDTO {
    private Long id;
    private ParticipantDTO participant;
    private String scannedCode;
    private String context;
    private boolean success;
    private String message;
    private LocalDateTime scanTime;
}
