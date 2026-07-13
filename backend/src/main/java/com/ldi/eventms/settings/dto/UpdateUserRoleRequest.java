package com.ldi.eventms.settings.dto;

import com.ldi.eventms.user.model.Role;
import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateUserRoleRequest {
    private String role;
}
