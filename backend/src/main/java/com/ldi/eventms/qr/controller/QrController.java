package com.ldi.eventms.qr.controller;

import com.ldi.eventms.participant.dto.ParticipantDTO;
import com.ldi.eventms.participant.service.ParticipantService;
import com.ldi.eventms.qr.service.QrCodeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/qr")
@RequiredArgsConstructor
public class QrController {

    private final QrCodeService qrCodeService;
    private final ParticipantService participantService;

    @GetMapping(value = "/{uniqueCode}", produces = MediaType.IMAGE_PNG_VALUE)
    @PreAuthorize("hasAuthority('PARTICIPANT_READ')")
    public ResponseEntity<byte[]> getQrCode(@PathVariable String uniqueCode) {
        // Validate participant exists
        ParticipantDTO participant = participantService.getParticipantByUniqueCode(uniqueCode);
        
        String qrContent = participant.getAssignedNumber() != null ? String.valueOf(participant.getAssignedNumber()) : participant.getUniqueCode();
        byte[] qrCode = qrCodeService.generateQrCodeImage(qrContent);
        
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.IMAGE_PNG);
        headers.setCacheControl("max-age=31536000"); // Cache for 1 year since QR is immutable
        
        return new ResponseEntity<>(qrCode, headers, HttpStatus.OK);
    }
}
