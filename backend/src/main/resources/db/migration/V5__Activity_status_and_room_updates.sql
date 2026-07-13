-- V5 Add Activity Status and Room updates
-- Flyway Migration Script

ALTER TABLE activities ADD COLUMN status VARCHAR(20) DEFAULT 'SCHEDULED';
UPDATE activities SET status = 'SCHEDULED' WHERE status IS NULL;
ALTER TABLE activities ALTER COLUMN status SET NOT NULL;
