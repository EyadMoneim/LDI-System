package com.ldi.eventms.survey.controller;

import com.ldi.eventms.common.ApiResponse;
import com.ldi.eventms.survey.dto.SubmitSurveyResponseRequest;
import com.ldi.eventms.survey.dto.SurveyResponseDTO;
import com.ldi.eventms.survey.model.Survey;
import com.ldi.eventms.survey.service.SurveyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/surveys")
@RequiredArgsConstructor
public class SurveyController {
    private final SurveyService surveyService;

    @GetMapping
    @PreAuthorize("hasAuthority('EVENT_READ')")
    public ResponseEntity<ApiResponse<List<Survey>>> getAllSurveys() {
        return ResponseEntity.ok(ApiResponse.success(surveyService.getAllSurveys()));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('MANAGE_SURVEYS')")
    public ResponseEntity<ApiResponse<Survey>> createSurvey(@Valid @RequestBody com.ldi.eventms.survey.dto.CreateSurveyRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Survey created successfully", surveyService.createSurvey(request)));
    }

    @PostMapping("/responses")
    @PreAuthorize("hasAuthority('PARTICIPANT_WRITE')")
    public ResponseEntity<ApiResponse<SurveyResponseDTO>> submitResponse(@Valid @RequestBody SubmitSurveyResponseRequest request) {
        SurveyResponseDTO dto = surveyService.submitResponse(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Response submitted successfully", dto));
    }

    @GetMapping("/{surveyId}/responses")
    @PreAuthorize("hasAuthority('EVENT_READ')")
    public ResponseEntity<ApiResponse<List<SurveyResponseDTO>>> getResponsesBySurveyId(@PathVariable Long surveyId) {
        return ResponseEntity.ok(ApiResponse.success(surveyService.getResponsesBySurveyId(surveyId)));
    }
}
