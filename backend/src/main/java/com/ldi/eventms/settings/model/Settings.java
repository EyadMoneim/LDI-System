package com.ldi.eventms.settings.model;

import com.ldi.eventms.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

@Entity
@Table(name = "settings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Settings extends BaseEntity {

    @Column(nullable = false)
    @Builder.Default
    private String systemName = "Event Management System";

    @Column(nullable = false)
    @Builder.Default
    private String organization = "LDI";

    @Column(nullable = false)
    @Builder.Default
    private String language = "English";

    @Column(nullable = false)
    @Builder.Default
    private String timezone = "Africa/Cairo";

    @Column(nullable = false)
    @Builder.Default
    private String dateFormat = "DD/MM/YYYY";

    @Column(nullable = false)
    @Builder.Default
    private boolean maintenanceMode = false;

    @Column(nullable = false)
    @Builder.Default
    private boolean backupEnabled = true;

    @Column(nullable = false)
    @Builder.Default
    private String theme = "Light";

    @Column(nullable = false)
    @Builder.Default
    private String passwordPolicy = "Strong";

    // Security settings
    @Column(nullable = false)
    @Builder.Default
    private boolean strongPasswords = true;

    @Column(nullable = false)
    @Builder.Default
    private boolean twoFactorAuth = false;

    @Column(nullable = false)
    @Builder.Default
    private boolean passwordResetAllowed = true;

    @Column(nullable = false)
    @Builder.Default
    private boolean loginLogs = true;

    @Column(nullable = false)
    @Builder.Default
    private boolean accountLock = true;

    @Column(nullable = false)
    @Builder.Default
    private int sessionTimeout = 30;
}