-- V4 Add role permissions table
-- Flyway Migration Script

CREATE TABLE role_permissions (
    id BIGSERIAL PRIMARY KEY,
    role_name VARCHAR(50) NOT NULL,
    permission_name VARCHAR(100) NOT NULL,
    
    CONSTRAINT uk_role_permission UNIQUE (role_name, permission_name)
);

-- DEVELOPER has all permissions
INSERT INTO role_permissions (role_name, permission_name) VALUES
('DEVELOPER', 'ALL_ACCESS');

-- ADMIN_PLUS_PLUS has full operational control
INSERT INTO role_permissions (role_name, permission_name) VALUES
('ADMIN_PLUS_PLUS', 'USER_READ'),
('ADMIN_PLUS_PLUS', 'USER_WRITE'),
('ADMIN_PLUS_PLUS', 'EVENT_READ'),
('ADMIN_PLUS_PLUS', 'EVENT_WRITE'),
('ADMIN_PLUS_PLUS', 'PARTICIPANT_READ'),
('ADMIN_PLUS_PLUS', 'PARTICIPANT_WRITE'),
('ADMIN_PLUS_PLUS', 'ROOM_READ'),
('ADMIN_PLUS_PLUS', 'ROOM_WRITE'),
('ADMIN_PLUS_PLUS', 'SCAN_READ'),
('ADMIN_PLUS_PLUS', 'SCAN_WRITE'),
('ADMIN_PLUS_PLUS', 'SYSTEM_SETTINGS');

-- ADMIN_PLUS has read-only analytics plus normal admin
INSERT INTO role_permissions (role_name, permission_name) VALUES
('ADMIN_PLUS', 'EVENT_READ'),
('ADMIN_PLUS', 'PARTICIPANT_READ'),
('ADMIN_PLUS', 'PARTICIPANT_WRITE'),
('ADMIN_PLUS', 'ROOM_READ'),
('ADMIN_PLUS', 'ROOM_WRITE'),
('ADMIN_PLUS', 'SCAN_READ'),
('ADMIN_PLUS', 'SCAN_WRITE'),
('ADMIN_PLUS', 'ANALYTICS_READ');

-- ADMIN has operational management
INSERT INTO role_permissions (role_name, permission_name) VALUES
('ADMIN', 'EVENT_READ'),
('ADMIN', 'PARTICIPANT_READ'),
('ADMIN', 'PARTICIPANT_WRITE'),
('ADMIN', 'ROOM_READ'),
('ADMIN', 'ROOM_WRITE'),
('ADMIN', 'SCAN_READ'),
('ADMIN', 'SCAN_WRITE');

-- OC has scanner only
INSERT INTO role_permissions (role_name, permission_name) VALUES
('OC', 'SCAN_WRITE'),
('OC', 'PARTICIPANT_READ');
