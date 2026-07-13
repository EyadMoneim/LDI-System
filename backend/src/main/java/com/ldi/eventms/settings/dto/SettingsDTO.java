package com.ldi.eventms.settings.dto;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SettingsDTO {
    private Long id;
    private String systemName;
    private String organization;
    private String language;
    private String timezone;
    private String dateFormat;
    private boolean maintenanceMode;
    private boolean backupEnabled;
    private String theme;
    private String passwordPolicy;

    // Security
    private boolean strongPasswords;
    private boolean twoFactorAuth;
    private boolean passwordResetAllowed;
    private boolean loginLogs;
    private boolean accountLock;
    private int sessionTimeout;
}
