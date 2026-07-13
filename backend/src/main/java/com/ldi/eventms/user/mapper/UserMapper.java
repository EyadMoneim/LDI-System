package com.ldi.eventms.user.mapper;

import com.ldi.eventms.user.dto.UserDTO;
import com.ldi.eventms.user.model.User;

/**
 * Maps between User entity and UserDTO.
 * Keeps password hash out of the API layer.
 */
public class UserMapper {

    private UserMapper() {
    }

    public static UserDTO toDTO(User user) {
        if (user == null) return null;
        return UserDTO.builder()
                .id(user.getId())
                .username(user.getUsername())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .role(user.getRole())
                .roleDisplayName(user.getRole()) // The frontend can fetch display names from the roles API
                .active(user.isActive())
                .lastLoginAt(user.getLastLoginAt())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
