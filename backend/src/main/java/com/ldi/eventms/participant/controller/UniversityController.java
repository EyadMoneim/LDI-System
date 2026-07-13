package com.ldi.eventms.participant.controller;

import com.ldi.eventms.common.ApiResponse;
import com.ldi.eventms.participant.dto.UniversityDTO;
import com.ldi.eventms.participant.service.UniversityService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/universities")
@RequiredArgsConstructor
public class UniversityController {

    private final UniversityService universityService;

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<List<UniversityDTO>>> getAllUniversities() {
        return ResponseEntity.ok(ApiResponse.success(universityService.getAllUniversities()));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('SYSTEM_SETTINGS') or hasAuthority('SYSTEM_SETTINGS_WRITE') or hasAuthority('MANAGE_PARTICIPANTS') or hasAuthority('PARTICIPANT_WRITE')")
    public ResponseEntity<ApiResponse<UniversityDTO>> addUniversity(@Valid @RequestBody UniversityDTO request) {
        UniversityDTO dto = universityService.addUniversity(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("University added successfully", dto));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('SYSTEM_SETTINGS') or hasAuthority('SYSTEM_SETTINGS_WRITE') or hasAuthority('MANAGE_PARTICIPANTS') or hasAuthority('PARTICIPANT_WRITE')")
    public ResponseEntity<ApiResponse<UniversityDTO>> updateUniversity(@PathVariable Long id, @Valid @RequestBody UniversityDTO request) {
        return ResponseEntity.ok(ApiResponse.success("University updated successfully", universityService.updateUniversity(id, request)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('SYSTEM_SETTINGS') or hasAuthority('SYSTEM_SETTINGS_WRITE') or hasAuthority('MANAGE_PARTICIPANTS') or hasAuthority('PARTICIPANT_WRITE')")
    public ResponseEntity<ApiResponse<Void>> deleteUniversity(@PathVariable Long id) {
        universityService.deleteUniversity(id);
        return ResponseEntity.ok(ApiResponse.success("University deleted successfully", null));
    }
}
