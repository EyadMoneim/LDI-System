package com.ldi.eventms.settings.dto;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RoleDTO {
    private String name;
    private String displayName;
    private String color;
    private boolean isSystem;
    private long usersCount;
    private long permissionsCount;
}
