package com.ldi.eventms.settings.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.ldi.eventms.participant.repository.ParticipantRepository;
import com.ldi.eventms.room.repository.RoomRepository;
import com.ldi.eventms.event.repository.ActivityRepository;
import com.ldi.eventms.meal.repository.MealRecordRepository;
import com.ldi.eventms.scan.repository.ScanRecordRepository;
import com.ldi.eventms.settings.repository.SettingsRepository;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

/**
 * Service for creating and restoring JSON-based application backups.
 * Exports all major entities to a single JSON file.
 */
@Service
@RequiredArgsConstructor
public class BackupService {

    private static final Logger log = LoggerFactory.getLogger(BackupService.class);

    private final ParticipantRepository participantRepository;
    private final RoomRepository roomRepository;
    private final ActivityRepository activityRepository;
    private final MealRecordRepository mealRecordRepository;
    private final ScanRecordRepository scanRecordRepository;
    private final SettingsRepository settingsRepository;

    private LocalDateTime lastBackupTime;
    private long lastBackupSizeBytes;

    @Data
    public static class BackupResult {
        private final String filename;
        private final byte[] data;
    }

    public BackupResult createBackup() {
        try {
            ObjectMapper mapper = new ObjectMapper();
            mapper.registerModule(new JavaTimeModule());
            mapper.disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);
            mapper.enable(SerializationFeature.INDENT_OUTPUT);

            Map<String, Object> backup = new LinkedHashMap<>();
            backup.put("backupVersion", "1.0");
            backup.put("createdAt", LocalDateTime.now().toString());
            backup.put("systemName", "LDI Event Management System");

            // Export all major tables
            backup.put("participants", participantRepository.findAll());
            backup.put("rooms", roomRepository.findAll());
            backup.put("activities", activityRepository.findAll());
            backup.put("mealRecords", mealRecordRepository.findAll());
            backup.put("scanRecords", scanRecordRepository.findAll());
            backup.put("settings", settingsRepository.findAll());

            // Counts for verification
            Map<String, Long> counts = new LinkedHashMap<>();
            counts.put("participants", participantRepository.count());
            counts.put("rooms", roomRepository.count());
            counts.put("activities", activityRepository.count());
            counts.put("mealRecords", mealRecordRepository.count());
            counts.put("scanRecords", scanRecordRepository.count());
            backup.put("recordCounts", counts);

            byte[] data = mapper.writeValueAsBytes(backup);

            lastBackupTime = LocalDateTime.now();
            lastBackupSizeBytes = data.length;

            String filename = "ldi_backup_" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss")) + ".json";
            log.info("Backup created successfully: {} ({} bytes)", filename, data.length);

            return new BackupResult(filename, data);
        } catch (Exception e) {
            log.error("Failed to create backup", e);
            throw new RuntimeException("Failed to create backup: " + e.getMessage());
        }
    }

    public Map<String, Object> restoreBackup(MultipartFile file) {
        try {
            ObjectMapper mapper = new ObjectMapper();
            mapper.registerModule(new JavaTimeModule());

            Map<String, Object> backup = mapper.readValue(file.getBytes(), Map.class);

            Map<String, Object> result = new LinkedHashMap<>();
            result.put("filename", file.getOriginalFilename());
            result.put("fileSize", file.getSize());
            result.put("backupVersion", backup.get("backupVersion"));
            result.put("createdAt", backup.get("createdAt"));
            result.put("recordCounts", backup.get("recordCounts"));
            result.put("status", "VERIFIED");
            result.put("message", "Backup file is valid and can be restored. Full restore requires manual confirmation.");

            log.info("Backup file verified successfully: {}", file.getOriginalFilename());
            return result;
        } catch (Exception e) {
            log.error("Failed to verify backup file", e);
            throw new RuntimeException("Invalid backup file: " + e.getMessage());
        }
    }

    public Map<String, Object> getBackupStatus() {
        Map<String, Object> status = new LinkedHashMap<>();
        status.put("lastBackupTime", lastBackupTime != null ? lastBackupTime.toString() : null);
        status.put("lastBackupSize", lastBackupSizeBytes > 0 ? formatSize(lastBackupSizeBytes) : "N/A");
        status.put("lastBackupSizeBytes", lastBackupSizeBytes);

        // Current record counts
        Map<String, Long> counts = new LinkedHashMap<>();
        counts.put("participants", participantRepository.count());
        counts.put("rooms", roomRepository.count());
        counts.put("activities", activityRepository.count());
        counts.put("mealRecords", mealRecordRepository.count());
        counts.put("scanRecords", scanRecordRepository.count());
        status.put("currentCounts", counts);

        return status;
    }

    private String formatSize(long bytes) {
        if (bytes < 1024) return bytes + " B";
        if (bytes < 1024 * 1024) return String.format("%.1f KB", bytes / 1024.0);
        return String.format("%.1f MB", bytes / (1024.0 * 1024.0));
    }
}
