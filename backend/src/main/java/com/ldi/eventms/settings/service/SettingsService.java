package com.ldi.eventms.settings.service;

import com.ldi.eventms.exception.ResourceNotFoundException;
import com.ldi.eventms.settings.dto.*;
import com.ldi.eventms.settings.model.Settings;
import com.ldi.eventms.settings.repository.SettingsRepository;
import com.ldi.eventms.user.dto.UserDTO;
import com.ldi.eventms.user.mapper.UserMapper;
import com.ldi.eventms.user.model.Role;
import com.ldi.eventms.user.model.RolePermission;
import com.ldi.eventms.user.model.User;
import com.ldi.eventms.user.repository.RolePermissionRepository;
import com.ldi.eventms.user.repository.RoleRepository;
import com.ldi.eventms.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.DatabaseMetaData;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SettingsService {

    private static final Logger log = LoggerFactory.getLogger(SettingsService.class);

    private final SettingsRepository settingsRepository;
    private final RolePermissionRepository rolePermissionRepository;
    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final DataSource dataSource;

    // ───────────── System Settings ─────────────

    @Transactional
    public SettingsDTO getSettings() {
        Settings settings = getOrCreateSettings();
        return toDTO(settings);
    }

    @Transactional
    public SettingsDTO updateSettings(UpdateSettingsRequest request) {
        Settings settings = getOrCreateSettings();

        if (request.getSystemName() != null) settings.setSystemName(request.getSystemName());
        if (request.getOrganization() != null) settings.setOrganization(request.getOrganization());
        if (request.getLanguage() != null) settings.setLanguage(request.getLanguage());
        if (request.getTimezone() != null) settings.setTimezone(request.getTimezone());
        if (request.getDateFormat() != null) settings.setDateFormat(request.getDateFormat());
        if (request.getMaintenanceMode() != null) settings.setMaintenanceMode(request.getMaintenanceMode());
        if (request.getBackupEnabled() != null) settings.setBackupEnabled(request.getBackupEnabled());
        if (request.getTheme() != null) settings.setTheme(request.getTheme());
        if (request.getPasswordPolicy() != null) settings.setPasswordPolicy(request.getPasswordPolicy());
        if (request.getStrongPasswords() != null) settings.setStrongPasswords(request.getStrongPasswords());
        if (request.getTwoFactorAuth() != null) settings.setTwoFactorAuth(request.getTwoFactorAuth());
        if (request.getPasswordResetAllowed() != null) settings.setPasswordResetAllowed(request.getPasswordResetAllowed());
        if (request.getLoginLogs() != null) settings.setLoginLogs(request.getLoginLogs());
        if (request.getAccountLock() != null) settings.setAccountLock(request.getAccountLock());
        if (request.getSessionTimeout() != null) settings.setSessionTimeout(request.getSessionTimeout());

        Settings saved = settingsRepository.save(settings);
        log.info("Settings updated successfully");
        return toDTO(saved);
    }

    // ───────────── Permission Matrix ─────────────

    public PermissionMatrixDTO getPermissionMatrix() {
        List<RolePermission> allPerms = rolePermissionRepository.findAll();

        // Group by role name
        Map<String, List<String>> grouped = allPerms.stream()
                .collect(Collectors.groupingBy(
                        RolePermission::getRoleName,
                        Collectors.mapping(RolePermission::getPermissionName, Collectors.toList())
                ));

        // Build entries for all roles
        List<PermissionMatrixDTO.RolePermissionEntry> entries = new ArrayList<>();
        List<Role> allRoles = roleRepository.findAll();
        for (Role role : allRoles) {
            entries.add(PermissionMatrixDTO.RolePermissionEntry.builder()
                    .roleName(role.getName())
                    .permissions(grouped.getOrDefault(role.getName(), new ArrayList<>()))
                    .build());
        }

        return PermissionMatrixDTO.builder().roles(entries).build();
    }

    @Transactional
    public PermissionMatrixDTO updatePermissionMatrix(PermissionMatrixDTO request) {
        for (PermissionMatrixDTO.RolePermissionEntry entry : request.getRoles()) {
            // Delete existing permissions for this role
            rolePermissionRepository.deleteByRoleName(entry.getRoleName());

            // Insert new permissions
            for (String perm : entry.getPermissions()) {
                rolePermissionRepository.save(RolePermission.builder()
                        .roleName(entry.getRoleName())
                        .permissionName(perm)
                        .build());
            }
        }

        log.info("Permission matrix updated for {} roles", request.getRoles().size());
        return getPermissionMatrix();
    }

    // ───────────── Database Status ─────────────

    public DatabaseStatusDTO getDatabaseStatus() {
        try (Connection conn = dataSource.getConnection()) {
            DatabaseMetaData meta = conn.getMetaData();
            return DatabaseStatusDTO.builder()
                    .connectionStatus("Connected")
                    .databaseType(meta.getDatabaseProductName())
                    .host(extractHost(meta.getURL()))
                    .port(extractPort(meta.getURL()))
                    .databaseName(extractDbName(meta.getURL()))
                    .storageInfo("Available")
                    .build();
        } catch (Exception e) {
            log.error("Failed to get database status", e);
            return DatabaseStatusDTO.builder()
                    .connectionStatus("Disconnected")
                    .databaseType("Unknown")
                    .host("Unknown")
                    .port("Unknown")
                    .databaseName("Unknown")
                    .storageInfo("Unavailable")
                    .build();
        }
    }

    public DatabaseStatusDTO testDatabaseConnection() {
        return getDatabaseStatus();
    }

    // ───────────── Dynamic Roles Management ─────────────

    @Transactional
    public void changeRolePassword(String roleName, String newPassword) {
        List<User> users = userRepository.findAll().stream()
                .filter(u -> u.getRole().equals(roleName))
                .toList();

        if (users.isEmpty()) {
            throw new IllegalArgumentException("No users found with role: " + roleName);
        }

        for (User user : users) {
            user.setPasswordHash(passwordEncoder.encode(newPassword));
            userRepository.save(user);
        }
    }

    public List<RoleDTO> getAllRoles() {
        List<Role> roles = roleRepository.findAll();
        
        return roles.stream().map(role -> {
            long usersCount = userRepository.countByRole(role.getName());
            long permsCount = rolePermissionRepository.findByRoleName(role.getName()).size();
            
            return RoleDTO.builder()
                    .name(role.getName())
                    .displayName(role.getDisplayName())
                    .color(role.getColor())
                    .isSystem(role.isSystem())
                    .usersCount(usersCount)
                    .permissionsCount(permsCount)
                    .build();
        }).collect(Collectors.toList());
    }

    @Transactional
    public RoleDTO createRole(CreateRoleRequest request) {
        if (roleRepository.existsByName(request.getName().toUpperCase())) {
            throw new IllegalArgumentException("Role name already exists");
        }

        Role role = Role.builder()
                .name(request.getName().toUpperCase().replaceAll("\\s+", "_"))
                .displayName(request.getDisplayName())
                .color(request.getColor())
                .isSystem(false)
                .build();

        Role saved = roleRepository.save(role);
        log.info("Created custom role: {}", saved.getName());
        
        return RoleDTO.builder()
                .name(saved.getName())
                .displayName(saved.getDisplayName())
                .color(saved.getColor())
                .isSystem(saved.isSystem())
                .usersCount(0)
                .permissionsCount(0)
                .build();
    }

    @Transactional
    public RoleDTO updateRole(String name, CreateRoleRequest request) {
        Role role = roleRepository.findByName(name)
                .orElseThrow(() -> new ResourceNotFoundException("Role", "name", name));

        if (role.isSystem()) {
            throw new IllegalArgumentException("Cannot modify system roles");
        }

        role.setDisplayName(request.getDisplayName());
        role.setColor(request.getColor());

        Role saved = roleRepository.save(role);
        
        long usersCount = userRepository.countByRole(saved.getName());
        long permsCount = rolePermissionRepository.findByRoleName(saved.getName()).size();
        
        return RoleDTO.builder()
                .name(saved.getName())
                .displayName(saved.getDisplayName())
                .color(saved.getColor())
                .isSystem(saved.isSystem())
                .usersCount(usersCount)
                .permissionsCount(permsCount)
                .build();
    }

    @Transactional
    public void deleteRole(String name) {
        Role role = roleRepository.findByName(name)
                .orElseThrow(() -> new ResourceNotFoundException("Role", "name", name));

        if (role.isSystem()) {
            throw new IllegalArgumentException("Cannot delete system roles");
        }

        if (userRepository.countByRole(name) > 0) {
            throw new IllegalArgumentException("Cannot delete role while it is assigned to users");
        }

        rolePermissionRepository.deleteByRoleName(name);
        roleRepository.delete(role);
        log.info("Deleted custom role: {}", name);
    }

    // ───────────── User Role Management ─────────────

    @Transactional
    public UserDTO updateUserRole(Long userId, String role) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        // Validate the role exists
        if (!roleRepository.existsByName(role)) {
            throw new IllegalArgumentException("Role does not exist: " + role);
        }

        user.setRole(role);
        User saved = userRepository.save(user);
        log.info("Updated role for user {} to {}", saved.getUsername(), role);
        return UserMapper.toDTO(saved);
    }

    // ───────────── Password Change ─────────────

    @Transactional
    public void changePassword(Long userId, ChangePasswordRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        if (!passwordEncoder.matches(request.getOldPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Current password is incorrect");
        }

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        log.info("Password changed for user {}", user.getUsername());
    }

    // ───────────── Helpers ─────────────

    private Settings getOrCreateSettings() {
        return settingsRepository.findFirstByOrderByIdAsc()
                .orElseGet(() -> settingsRepository.save(Settings.builder().build()));
    }

    private SettingsDTO toDTO(Settings s) {
        return SettingsDTO.builder()
                .id(s.getId())
                .systemName(s.getSystemName())
                .organization(s.getOrganization())
                .language(s.getLanguage())
                .timezone(s.getTimezone())
                .dateFormat(s.getDateFormat())
                .maintenanceMode(s.isMaintenanceMode())
                .backupEnabled(s.isBackupEnabled())
                .theme(s.getTheme())
                .passwordPolicy(s.getPasswordPolicy())
                .strongPasswords(s.isStrongPasswords())
                .twoFactorAuth(s.isTwoFactorAuth())
                .passwordResetAllowed(s.isPasswordResetAllowed())
                .loginLogs(s.isLoginLogs())
                .accountLock(s.isAccountLock())
                .sessionTimeout(s.getSessionTimeout())
                .build();
    }

    private String extractHost(String url) {
        try {
            // jdbc:postgresql://host:port/db
            String stripped = url.replaceFirst("jdbc:\\w+://", "");
            String hostPort = stripped.split("/")[0].split("\\?")[0];
            return hostPort.contains(":") ? hostPort.split(":")[0] : hostPort;
        } catch (Exception e) {
            return "Unknown";
        }
    }

    private String extractPort(String url) {
        try {
            String stripped = url.replaceFirst("jdbc:\\w+://", "");
            String hostPort = stripped.split("/")[0].split("\\?")[0];
            return hostPort.contains(":") ? hostPort.split(":")[1] : "5432";
        } catch (Exception e) {
            return "Unknown";
        }
    }

    private String extractDbName(String url) {
        try {
            String stripped = url.replaceFirst("jdbc:\\w+://", "");
            String afterHost = stripped.split("/", 2)[1];
            return afterHost.split("\\?")[0];
        } catch (Exception e) {
            return "Unknown";
        }
    }
}
