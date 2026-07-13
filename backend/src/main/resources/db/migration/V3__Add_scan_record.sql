-- V3 Add scan records table
-- Flyway Migration Script

CREATE TABLE scan_records (
    id BIGSERIAL PRIMARY KEY,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    deleted BOOLEAN NOT NULL DEFAULT FALSE,
    participant_id BIGINT,
    scanned_code VARCHAR(100),
    scanner_id BIGINT NOT NULL,
    event_id BIGINT,
    context VARCHAR(100) NOT NULL,
    success BOOLEAN NOT NULL,
    message VARCHAR(500),
    scanned_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_scan_participant FOREIGN KEY (participant_id) REFERENCES participants(id),
    CONSTRAINT fk_scan_scanner FOREIGN KEY (scanner_id) REFERENCES users(id),
    CONSTRAINT fk_scan_event FOREIGN KEY (event_id) REFERENCES events(id)
);

CREATE INDEX idx_scan_records_context ON scan_records(participant_id, context, success);
