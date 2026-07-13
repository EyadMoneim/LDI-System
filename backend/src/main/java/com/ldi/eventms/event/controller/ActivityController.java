package com.ldi.eventms.event.controller;

import com.ldi.eventms.common.ApiResponse;
import com.ldi.eventms.event.model.Activity;
import com.ldi.eventms.event.service.ActivityService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.List;

@RestController
@RequestMapping("/activities")
@RequiredArgsConstructor
public class ActivityController {
    private final ActivityService activityService;

    @GetMapping
    @PreAuthorize("hasAnyAuthority('EVENT_READ', 'SCAN_WRITE')")
    public ResponseEntity<ApiResponse<List<com.ldi.eventms.event.dto.ActivityDTO>>> getAllActivities() {
        return ResponseEntity.ok(ApiResponse.success(activityService.getAllActivities()));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('EVENT_READ', 'SCAN_WRITE')")
    public ResponseEntity<ApiResponse<com.ldi.eventms.event.dto.ActivityDTO>> getActivityById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(activityService.getActivityById(id)));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('EVENT_WRITE')")
    public ResponseEntity<ApiResponse<com.ldi.eventms.event.dto.ActivityDTO>> createActivity(@Valid @RequestBody com.ldi.eventms.event.dto.ActivityDTO request) {
        return ResponseEntity.ok(ApiResponse.success("Activity created successfully", activityService.createActivity(request)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('EVENT_WRITE')")
    public ResponseEntity<ApiResponse<com.ldi.eventms.event.dto.ActivityDTO>> updateActivity(@PathVariable Long id, @Valid @RequestBody com.ldi.eventms.event.dto.ActivityDTO request) {
        return ResponseEntity.ok(ApiResponse.success("Activity updated successfully", activityService.updateActivity(id, request)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('EVENT_WRITE')")
    public ResponseEntity<ApiResponse<Void>> deleteActivity(@PathVariable Long id) {
        activityService.deleteActivity(id);
        return ResponseEntity.ok(ApiResponse.success("Activity deleted successfully"));
    }
}
