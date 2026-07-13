-- V2 Add event module
-- Flyway Migration Script

CREATE TABLE events (
    id BIGSERIAL PRIMARY KEY,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    deleted BOOLEAN NOT NULL DEFAULT FALSE,
    name VARCHAR(100) NOT NULL UNIQUE,
    description VARCHAR(500),
    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'DRAFT'
);

ALTER TABLE participants ADD COLUMN event_id BIGINT;
ALTER TABLE rooms ADD COLUMN event_id BIGINT;
ALTER TABLE activities ADD COLUMN event_id BIGINT;
ALTER TABLE meal_records ADD COLUMN event_id BIGINT;
ALTER TABLE surveys ADD COLUMN event_id BIGINT;

-- Note: We add it as nullable first, to not break existing data (if any), 
-- but in production we'd populate a default event and set it NOT NULL.
-- Since this is initial dev, we'll assume it can be nullable or we can update it later.

-- Add foreign keys
ALTER TABLE participants ADD CONSTRAINT fk_participant_event FOREIGN KEY (event_id) REFERENCES events (id);
ALTER TABLE rooms ADD CONSTRAINT fk_room_event FOREIGN KEY (event_id) REFERENCES events (id);
ALTER TABLE activities ADD CONSTRAINT fk_activity_event FOREIGN KEY (event_id) REFERENCES events (id);
ALTER TABLE meal_records ADD CONSTRAINT fk_meal_event FOREIGN KEY (event_id) REFERENCES events (id);
ALTER TABLE surveys ADD CONSTRAINT fk_survey_event FOREIGN KEY (event_id) REFERENCES events (id);
