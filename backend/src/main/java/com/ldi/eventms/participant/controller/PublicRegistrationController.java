package com.ldi.eventms.participant.controller;

import com.ldi.eventms.common.ApiResponse;
import com.ldi.eventms.participant.dto.ParticipantDTO;
import com.ldi.eventms.participant.dto.ParticipantRegistrationRequest;
import com.ldi.eventms.participant.service.ParticipantService;
import com.ldi.eventms.participant.service.UniversityService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/public/forms")
@RequiredArgsConstructor
public class PublicRegistrationController {

    private final ParticipantService participantService;
    private final UniversityService universityService;
    private final com.ldi.eventms.survey.service.SurveyService surveyService;

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<ParticipantDTO>> publicRegisterParticipant(@Valid @RequestBody ParticipantRegistrationRequest request) {
        // Enforce basic student role for public registration or map from form logic
        if (request.getParticipantRole() == null) {
            request.setParticipantRole("STUDENT");
        }
        ParticipantDTO participant = participantService.registerParticipant(request);
        return ResponseEntity.ok(ApiResponse.success("Successfully registered via public form. QR Code sent to email.", participant));
    }

    @GetMapping("/universities")
    public ResponseEntity<ApiResponse<java.util.List<com.ldi.eventms.participant.dto.UniversityDTO>>> getActiveUniversities() {
        return ResponseEntity.ok(ApiResponse.success(universityService.getActiveUniversities()));
    }

    @GetMapping(value = "/qr/{uniqueCode}", produces = org.springframework.http.MediaType.IMAGE_PNG_VALUE)
    public ResponseEntity<byte[]> getParticipantQrCode(@PathVariable String uniqueCode) {
        return ResponseEntity.ok(participantService.getParticipantQrImage(uniqueCode));
    }

    @GetMapping("/surveys")
    public ResponseEntity<ApiResponse<java.util.List<com.ldi.eventms.survey.model.Survey>>> getActiveSurveys() {
        return ResponseEntity.ok(ApiResponse.success(surveyService.getAllSurveys()));
    }

    @PostMapping("/surveys/responses")
    public ResponseEntity<ApiResponse<com.ldi.eventms.survey.dto.SurveyResponseDTO>> submitPublicSurveyResponse(
            @Valid @RequestBody com.ldi.eventms.survey.dto.PublicSubmitSurveyRequest request) {
        com.ldi.eventms.survey.dto.SurveyResponseDTO dto = surveyService.submitPublicResponse(request);
        return ResponseEntity.ok(ApiResponse.success("Survey response submitted successfully", dto));
    }
}
