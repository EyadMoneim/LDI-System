package com.ldi.eventms.settings.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateRoleRequest {
    @NotBlank(message = "Role name is required")
    private String name;

    @NotBlank(message = "Display name is required")
    private String displayName;

    @NotBlank(message = "Color is required")
    private String color;
}
