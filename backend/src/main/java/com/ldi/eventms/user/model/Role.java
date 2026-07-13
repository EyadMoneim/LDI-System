package com.ldi.eventms.user.model;

import com.ldi.eventms.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

@Entity
@Table(name = "roles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Role extends BaseEntity {

    @Column(nullable = false, unique = true)
    private String name;

    @Column(nullable = false)
    private String displayName;

    @Column(nullable = false)
    private String color;

    @Column(nullable = false)
    @Builder.Default
    private boolean isSystem = false;

    // Static constants for system roles to maintain compatibility
    public static final String DEVELOPER = "DEVELOPER";
    public static final String ADMIN_PLUS_PLUS = "ADMIN_PLUS_PLUS";
    public static final String ADMIN_PLUS = "ADMIN_PLUS";
    public static final String ADMIN = "ADMIN";
    public static final String OC = "OC";
}
