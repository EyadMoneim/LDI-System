-- V10: Drop unique constraint on universities.name to support soft-delete properly
-- The application-level duplicate check in UniversityService handles uniqueness.

-- Drop the unique constraint/index on name (Hibernate auto-creates it as uk_<hash> or universities_name_key)
DO $$
BEGIN
    -- Try dropping the constraint if it exists (PostgreSQL style)
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE table_name = 'universities' AND constraint_type = 'UNIQUE'
        AND constraint_name != 'universities_pkey'
    ) THEN
        EXECUTE (
            SELECT 'ALTER TABLE universities DROP CONSTRAINT ' || constraint_name
            FROM information_schema.table_constraints
            WHERE table_name = 'universities' AND constraint_type = 'UNIQUE'
            AND constraint_name != 'universities_pkey'
            LIMIT 1
        );
    END IF;
END $$;
