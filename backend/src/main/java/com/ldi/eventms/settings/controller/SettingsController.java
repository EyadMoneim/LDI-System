package com.ldi.eventms.settings.controller;

import com.ldi.eventms.common.ApiResponse;
import com.ldi.eventms.settings.dto.*;
import com.ldi.eventms.settings.service.SettingsService;
import com.ldi.eventms.survey.dto.CreateSurveyQuestionRequest;
import com.ldi.eventms.survey.dto.SurveyQuestionDTO;
import com.ldi.eventms.survey.dto.UpdateSurveyQuestionRequest;
import com.ldi.eventms.survey.service.SurveyService;
import com.ldi.eventms.user.dto.UserDTO;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/settings")
@RequiredArgsConstructor
public class SettingsController {

    private final SettingsService settingsService;
    private final SurveyService surveyService;

    // ───────────── System Settings ─────────────

    @GetMapping
    @PreAuthorize("hasAuthority('SYSTEM_SETTINGS')")
    public ResponseEntity<ApiResponse<SettingsDTO>> getSettings() {
        return ResponseEntity.ok(ApiResponse.success(settingsService.getSettings()));
    }

    @GetMapping("/maintenance-status")
    public ResponseEntity<ApiResponse<Boolean>> getMaintenanceStatus() {
        return ResponseEntity.ok(ApiResponse.success(settingsService.getSettings().isMaintenanceMode()));
    }

    @PutMapping
    @PreAuthorize("hasAuthority('SYSTEM_SETTINGS')")
    public ResponseEntity<ApiResponse<SettingsDTO>> updateSettings(@Valid @RequestBody UpdateSettingsRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Settings updated successfully", settingsService.updateSettings(request)));
    }

    // ───────────── Permission Matrix ─────────────

    @PutMapping("/roles/{roleName}/password")
    @PreAuthorize("hasAuthority('SYSTEM_SETTINGS')")
    public ResponseEntity<ApiResponse<Void>> changeRolePassword(
            @PathVariable String roleName,
            @Valid @RequestBody ChangeRolePasswordRequest request) {
        settingsService.changeRolePassword(roleName, request.getNewPassword());
        return ResponseEntity.ok(ApiResponse.success("Role password updated successfully"));
    }

    @GetMapping("/permissions")
    @PreAuthorize("hasAuthority('SYSTEM_SETTINGS')")
    public ResponseEntity<ApiResponse<PermissionMatrixDTO>> getPermissionMatrix() {
        return ResponseEntity.ok(ApiResponse.success(settingsService.getPermissionMatrix()));
    }

    @PutMapping("/permissions")
    @PreAuthorize("hasAuthority('SYSTEM_SETTINGS')")
    public ResponseEntity<ApiResponse<PermissionMatrixDTO>> updatePermissionMatrix(@Valid @RequestBody PermissionMatrixDTO request) {
        return ResponseEntity.ok(ApiResponse.success("Permissions updated successfully", settingsService.updatePermissionMatrix(request)));
    }

    // ───────────── Survey Question Management ─────────────

    @GetMapping("/surveys/{surveyId}/questions")
    @PreAuthorize("hasAuthority('SYSTEM_SETTINGS')")
    public ResponseEntity<ApiResponse<java.util.List<SurveyQuestionDTO>>> getSurveyQuestions(@PathVariable Long surveyId) {
        return ResponseEntity.ok(ApiResponse.success(surveyService.getQuestionsBySurveyId(surveyId)));
    }

    @PostMapping("/surveys/{surveyId}/questions")
    @PreAuthorize("hasAuthority('SYSTEM_SETTINGS')")
    public ResponseEntity<ApiResponse<SurveyQuestionDTO>> createSurveyQuestion(
            @PathVariable Long surveyId,
            @Valid @RequestBody CreateSurveyQuestionRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Survey question created successfully", surveyService.createQuestion(surveyId, request)));
    }

    @PutMapping("/surveys/{surveyId}/questions/{questionId}")
    @PreAuthorize("hasAuthority('SYSTEM_SETTINGS')")
    public ResponseEntity<ApiResponse<SurveyQuestionDTO>> updateSurveyQuestion(
            @PathVariable Long surveyId,
            @PathVariable Long questionId,
            @Valid @RequestBody UpdateSurveyQuestionRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Survey question updated successfully", surveyService.updateQuestion(surveyId, questionId, request)));
    }

    @DeleteMapping("/surveys/{surveyId}/questions/{questionId}")
    @PreAuthorize("hasAuthority('SYSTEM_SETTINGS')")
    public ResponseEntity<ApiResponse<Void>> deleteSurveyQuestion(
            @PathVariable Long surveyId,
            @PathVariable Long questionId) {
        surveyService.deleteQuestion(surveyId, questionId);
        return ResponseEntity.ok(ApiResponse.success("Survey question removed successfully"));
    }

    // ───────────── Dynamic Roles ─────────────

    @GetMapping("/roles")
    @PreAuthorize("hasAuthority('SYSTEM_SETTINGS')")
    public ResponseEntity<ApiResponse<java.util.List<RoleDTO>>> getAllRoles() {
        return ResponseEntity.ok(ApiResponse.success(settingsService.getAllRoles()));
    }

    @PostMapping("/roles")
    @PreAuthorize("hasAuthority('SYSTEM_SETTINGS')")
    public ResponseEntity<ApiResponse<RoleDTO>> createRole(@Valid @RequestBody CreateRoleRequest request) {
        try {
            return ResponseEntity.ok(ApiResponse.success("Role created successfully", settingsService.createRole(request)));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/roles/{name}")
    @PreAuthorize("hasAuthority('SYSTEM_SETTINGS')")
    public ResponseEntity<ApiResponse<RoleDTO>> updateRole(
            @PathVariable String name, 
            @Valid @RequestBody CreateRoleRequest request) {
        try {
            return ResponseEntity.ok(ApiResponse.success("Role updated successfully", settingsService.updateRole(name, request)));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @DeleteMapping("/roles/{name}")
    @PreAuthorize("hasAuthority('SYSTEM_SETTINGS')")
    public ResponseEntity<ApiResponse<Void>> deleteRole(@PathVariable String name) {
        try {
            settingsService.deleteRole(name);
            return ResponseEntity.ok(ApiResponse.success("Role deleted successfully"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // ───────────── Database Status ─────────────

    @GetMapping("/database")
    @PreAuthorize("hasAuthority('SYSTEM_SETTINGS')")
    public ResponseEntity<ApiResponse<DatabaseStatusDTO>> getDatabaseStatus() {
        return ResponseEntity.ok(ApiResponse.success(settingsService.getDatabaseStatus()));
    }

    @PostMapping("/database/test")
    @PreAuthorize("hasAuthority('SYSTEM_SETTINGS')")
    public ResponseEntity<ApiResponse<DatabaseStatusDTO>> testDatabaseConnection() {
        return ResponseEntity.ok(ApiResponse.success("Database connection successful", settingsService.testDatabaseConnection()));
    }

    // ───────────── User Role Management ─────────────

    @PutMapping("/users/{id}/role")
    @PreAuthorize("hasAuthority('SYSTEM_SETTINGS')")
    public ResponseEntity<ApiResponse<UserDTO>> updateUserRole(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserRoleRequest request) {
        try {
            return ResponseEntity.ok(ApiResponse.success("User role updated successfully", settingsService.updateUserRole(id, request.getRole())));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // ───────────── Password Change ─────────────

    @PutMapping("/users/{id}/password")
    @PreAuthorize("isAuthenticated() and (authentication.principal.username == @userRepository.findById(#id).orElse(new com.ldi.eventms.user.model.User()).username or hasAuthority('SYSTEM_SETTINGS'))")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @PathVariable Long id,
            @Valid @RequestBody ChangePasswordRequest request) {
        try {
            settingsService.changePassword(id, request);
            return ResponseEntity.ok(ApiResponse.success("Password changed successfully"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
