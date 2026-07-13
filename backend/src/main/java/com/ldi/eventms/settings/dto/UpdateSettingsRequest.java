package com.ldi.eventms.settings.dto;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateSettingsRequest {
    private String systemName;
    private String organization;
    private String language;
    private String timezone;
    private String dateFormat;
    private Boolean maintenanceMode;
    private Boolean backupEnabled;
    private String theme;
    private String passwordPolicy;

    // Security
    private Boolean strongPasswords;
    private Boolean twoFactorAuth;
    private Boolean passwordResetAllowed;
    private Boolean loginLogs;
    private Boolean accountLock;
    private Integer sessionTimeout;
}
