package com.ldi.eventms.audit.controller;

import com.ldi.eventms.audit.model.AuditLog;
import com.ldi.eventms.audit.service.AuditService;
import com.ldi.eventms.common.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/audit")
@RequiredArgsConstructor
@PreAuthorize("hasAuthority('SYSTEM_SETTINGS')")
public class AuditController {

    private final AuditService auditService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<AuditLog>>> getAuditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        Page<AuditLog> result = auditService.getAuditLogs(
                PageRequest.of(page, size, Sort.by("performedAt").descending()));
        return ResponseEntity.ok(ApiResponse.paginated(
                result.getContent(), result.getNumber(), result.getTotalPages(), result.getTotalElements()));
    }

    @GetMapping("/entity/{entityType}/{entityId}")
    public ResponseEntity<ApiResponse<List<AuditLog>>> getByEntity(
            @PathVariable String entityType,
            @PathVariable Long entityId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        Page<AuditLog> result = auditService.getAuditLogsByEntity(entityType, entityId,
                PageRequest.of(page, size, Sort.by("performedAt").descending()));
        return ResponseEntity.ok(ApiResponse.paginated(
                result.getContent(), result.getNumber(), result.getTotalPages(), result.getTotalElements()));
    }

    @GetMapping("/user/{username}")
    public ResponseEntity<ApiResponse<List<AuditLog>>> getByUser(
            @PathVariable String username,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        Page<AuditLog> result = auditService.getAuditLogsByUser(username,
                PageRequest.of(page, size, Sort.by("performedAt").descending()));
        return ResponseEntity.ok(ApiResponse.paginated(
                result.getContent(), result.getNumber(), result.getTotalPages(), result.getTotalElements()));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<AuditLog>>> searchAuditLogs(
            @RequestParam String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        Page<AuditLog> result = auditService.searchAuditLogs(query,
                PageRequest.of(page, size, Sort.by("performedAt").descending()));
        return ResponseEntity.ok(ApiResponse.paginated(
                result.getContent(), result.getNumber(), result.getTotalPages(), result.getTotalElements()));
    }
}
