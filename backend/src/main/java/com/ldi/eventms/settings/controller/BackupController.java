package com.ldi.eventms.settings.controller;

import com.ldi.eventms.common.ApiResponse;
import com.ldi.eventms.settings.service.BackupService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/settings/backup")
@RequiredArgsConstructor
public class BackupController {

    private final BackupService backupService;

    @PostMapping("/create")
    @PreAuthorize("hasAuthority('SYSTEM_SETTINGS')")
    public ResponseEntity<byte[]> createBackup() {
        BackupService.BackupResult result = backupService.createBackup();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("Content-Disposition", "attachment; filename=\"" + result.getFilename() + "\"");

        return ResponseEntity.ok()
                .headers(headers)
                .body(result.getData());
    }

    @PostMapping("/restore")
    @PreAuthorize("hasAuthority('SYSTEM_SETTINGS')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> restoreBackup(@RequestParam("file") MultipartFile file) {
        try {
            Map<String, Object> result = backupService.restoreBackup(file);
            return ResponseEntity.ok(ApiResponse.success("Backup restored successfully", result));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Restore failed: " + e.getMessage()));
        }
    }

    @GetMapping("/status")
    @PreAuthorize("hasAuthority('SYSTEM_SETTINGS')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getBackupStatus() {
        return ResponseEntity.ok(ApiResponse.success(backupService.getBackupStatus()));
    }
}
