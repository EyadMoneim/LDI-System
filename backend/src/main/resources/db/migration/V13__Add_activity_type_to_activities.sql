-- V13 Add activity_type column to activities
-- Flyway Migration Script

ALTER TABLE activities
    ADD COLUMN IF NOT EXISTS activity_type VARCHAR(50);

UPDATE activities
SET activity_type = COALESCE(activity_type, 'GENERAL')
WHERE activity_type IS NULL;

ALTER TABLE activities
    ALTER COLUMN activity_type SET DEFAULT 'GENERAL';
