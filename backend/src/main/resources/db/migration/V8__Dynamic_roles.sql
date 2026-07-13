CREATE TABLE roles (
    id BIGSERIAL PRIMARY KEY,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    deleted BOOLEAN NOT NULL DEFAULT false,
    name VARCHAR(255) NOT NULL UNIQUE,
    display_name VARCHAR(255) NOT NULL,
    color VARCHAR(255) NOT NULL,
    is_system BOOLEAN NOT NULL DEFAULT false
);

INSERT INTO roles (name, display_name, color, is_system) VALUES 
('DEVELOPER', 'Developer', '#dc2626', true),
('ADMIN_PLUS_PLUS', 'Admin++', '#2563eb', true),
('ADMIN_PLUS', 'Admin+', '#16a34a', true),
('ADMIN', 'Admin', '#ca8a04', true),
('OC', 'OC', '#9333ea', true);
