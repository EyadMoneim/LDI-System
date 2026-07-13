package com.ldi.eventms.config;

import com.ldi.eventms.user.model.Role;
import com.ldi.eventms.user.model.User;
import com.ldi.eventms.user.repository.RolePermissionRepository;
import com.ldi.eventms.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Initializes the database with default data if it's empty.
 * Creates default accounts for each role so users can log in and test.
 */
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);
    private final UserRepository userRepository;
    private final RolePermissionRepository rolePermissionRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        initializeDefaultAccounts();
        initializeDefaultPermissions();
    }

    private void initializeDefaultAccounts() {
        // Developer account
        createAccountIfMissing(
                Role.DEVELOPER, "developer", "System Developer",
                "developer@eventms.ldi.com", "dev123!"
        );

        // Admin++ account
        createAccountIfMissing(
                Role.ADMIN_PLUS_PLUS, "adminpp", "Super Admin",
                "adminpp@eventms.ldi.com", "admin123!"
        );

        // Admin+ account
        createAccountIfMissing(
                Role.ADMIN_PLUS, "adminplus", "Admin Plus",
                "adminplus@eventms.ldi.com", "admin123!"
        );

        // Admin account
        createAccountIfMissing(
                Role.ADMIN, "admin", "Admin User",
                "admin@eventms.ldi.com", "admin123!"
        );

        // OC account
        createAccountIfMissing(
                Role.OC, "oc_user", "OC Scanner",
                "oc@eventms.ldi.com", "oc123!"
        );
    }

    private void createAccountIfMissing(String roleName, String username, String fullName, String email, String password) {
        if (userRepository.countByRole(roleName) == 0) {
            // Check if username already exists (edge case)
            if (userRepository.existsByUsername(username)) {
                log.warn("Username '{}' already exists, skipping account creation for role {}", username, roleName);
                return;
            }
            if (userRepository.existsByEmail(email)) {
                log.warn("Email '{}' already exists, skipping account creation for role {}", email, roleName);
                return;
            }

            User user = User.builder()
                    .username(username)
                    .fullName(fullName)
                    .email(email)
                    .passwordHash(passwordEncoder.encode(password))
                    .role(roleName)
                    .active(true)
                    .build();

            userRepository.save(user);
            log.info("Created default {} account (username: {}, password: {})", roleName, username, password);
        }
    }

    private void initializeDefaultPermissions() {
        if (rolePermissionRepository.count() == 0) {
            log.info("No role permissions found. Initializing default permissions matrix...");
            
            // Developer & Admin++ get full system settings
            addPermission(Role.DEVELOPER, "SYSTEM_SETTINGS");
            addPermission(Role.ADMIN_PLUS_PLUS, "SYSTEM_SETTINGS");
            
            // Add some base permissions mapped to existing frontend UI
            String[] commonPerms = {"DASHBOARD", "MANAGE_EVENTS", "MANAGE_PARTICIPANTS", "MANAGE_ROOMS", "MANAGE_ACTIVITIES", "MANAGE_MEALS", "MANAGE_SURVEYS", "MANAGE_USERS", "MANAGE_FORMS", "MANAGE_QR"};
            
            for (String perm : commonPerms) {
                addPermission(Role.DEVELOPER, perm);
                addPermission(Role.ADMIN_PLUS_PLUS, perm);
                addPermission(Role.ADMIN_PLUS, perm);
            }
            
            addPermission(Role.ADMIN, "DASHBOARD");
            addPermission(Role.ADMIN, "MANAGE_EVENTS");
            addPermission(Role.ADMIN, "MANAGE_PARTICIPANTS");
            
            addPermission(Role.OC, "DASHBOARD");
            addPermission(Role.OC, "MANAGE_PARTICIPANTS");
            addPermission(Role.OC, "SCAN_WRITE");
            addPermission(Role.OC, "MANAGE_ROOMS");
            addPermission(Role.OC, "MANAGE_MEALS");
            addPermission(Role.OC, "MANAGE_ACTIVITIES");
        }
    }

    private void addPermission(String roleName, String permission) {
        rolePermissionRepository.save(com.ldi.eventms.user.model.RolePermission.builder()
                .roleName(roleName)
                .permissionName(permission)
                .build());
    }
}
