-- V14: Fix unique constraints on participants for soft-delete compatibility

-- Drop unique constraints dynamically (these may have auto-generated names)
DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN (
        SELECT constraint_name
        FROM information_schema.table_constraints
        WHERE table_name = 'participants' AND constraint_type = 'UNIQUE'
    ) LOOP
        EXECUTE 'ALTER TABLE participants DROP CONSTRAINT ' || r.constraint_name;
    END LOOP;
END $$;

-- Create partial unique indexes to enforce uniqueness only for non-deleted records
CREATE UNIQUE INDEX IF NOT EXISTS uk_participants_email ON participants(email) WHERE deleted = false;
CREATE UNIQUE INDEX IF NOT EXISTS uk_participants_national_id ON participants(national_id) WHERE deleted = false;
CREATE UNIQUE INDEX IF NOT EXISTS uk_participants_unique_code ON participants(unique_code) WHERE deleted = false;
CREATE UNIQUE INDEX IF NOT EXISTS uk_participants_qr_code_data ON participants(qr_code_data) WHERE qr_code_data IS NOT NULL AND deleted = false;
