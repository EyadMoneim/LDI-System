package com.ldi.eventms.settings.dto;

import lombok.*;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PermissionMatrixDTO {

    private List<RolePermissionEntry> roles;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RolePermissionEntry {
        private String roleName;
        private List<String> permissions;
    }
}
