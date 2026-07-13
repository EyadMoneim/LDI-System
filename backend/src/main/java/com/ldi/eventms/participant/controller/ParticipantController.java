package com.ldi.eventms.participant.controller;

import com.ldi.eventms.common.ApiResponse;
import com.ldi.eventms.participant.dto.ParticipantDTO;
import com.ldi.eventms.participant.dto.ParticipantRegistrationRequest;
import com.ldi.eventms.participant.service.ParticipantService;
import com.ldi.eventms.participant.service.ExcelExportService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/participants")
@RequiredArgsConstructor
public class ParticipantController {

    private final ParticipantService participantService;
    private final ExcelExportService excelExportService;

    @PostMapping
    @PreAuthorize("hasAuthority('PARTICIPANT_WRITE')")
    public ResponseEntity<ApiResponse<ParticipantDTO>> registerParticipant(@Valid @RequestBody ParticipantRegistrationRequest request) {
        ParticipantDTO participant = participantService.registerParticipant(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Participant registered successfully", participant));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('PARTICIPANT_WRITE')")
    public ResponseEntity<ApiResponse<ParticipantDTO>> updateParticipant(@PathVariable Long id,
                                                                        @Valid @RequestBody ParticipantRegistrationRequest request) {
        ParticipantDTO participant = participantService.updateParticipant(id, request);
        return ResponseEntity.ok(ApiResponse.success("Participant updated successfully", participant));
    }

    @GetMapping
    @PreAuthorize("hasAuthority('PARTICIPANT_READ')")
    public ResponseEntity<ApiResponse<List<ParticipantDTO>>> getAllParticipants(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Page<ParticipantDTO> result = participantService.getAllParticipants(
                PageRequest.of(page, size, Sort.by("createdAt").descending()));
        return ResponseEntity.ok(ApiResponse.paginated(
                result.getContent(), result.getNumber(), result.getTotalPages(), result.getTotalElements()));
    }

    @GetMapping("/export")
    @PreAuthorize("hasAuthority('PARTICIPANT_READ')")
    public ResponseEntity<byte[]> exportParticipants() {
        // Fetch all participants (or add filtering if needed, for now we export all)
        Page<ParticipantDTO> result = participantService.getAllParticipants(PageRequest.of(0, 10000, Sort.by("fullName").ascending()));
        byte[] excelFile = excelExportService.exportParticipantsToExcel(result.getContent());

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"));
        headers.setContentDispositionFormData("attachment", "participants_export.xlsx");

        return ResponseEntity.ok()
                .headers(headers)
                .body(excelFile);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('PARTICIPANT_READ')")
    public ResponseEntity<ApiResponse<ParticipantDTO>> getParticipantById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(participantService.getParticipantById(id)));
    }

    @GetMapping("/code/{uniqueCode}")
    @PreAuthorize("hasAuthority('PARTICIPANT_READ')")
    public ResponseEntity<ApiResponse<ParticipantDTO>> getParticipantByUniqueCode(@PathVariable String uniqueCode) {
        return ResponseEntity.ok(ApiResponse.success(participantService.getParticipantByUniqueCode(uniqueCode)));
    }


    @GetMapping("/search")
    @PreAuthorize("hasAuthority('PARTICIPANT_READ')")
    public ResponseEntity<ApiResponse<List<ParticipantDTO>>> searchParticipants(
            @RequestParam String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Page<ParticipantDTO> result = participantService.searchParticipants(query,
                PageRequest.of(page, size, Sort.by("createdAt").descending()));
        return ResponseEntity.ok(ApiResponse.paginated(
                result.getContent(), result.getNumber(), result.getTotalPages(), result.getTotalElements()));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('PARTICIPANT_WRITE')")
    public ResponseEntity<ApiResponse<Void>> deleteParticipant(@PathVariable Long id) {
        participantService.deleteParticipant(id);
        return ResponseEntity.ok(ApiResponse.success("Participant deleted successfully"));
    }
}
