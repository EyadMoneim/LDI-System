package com.ldi.eventms.scan.model;

import com.ldi.eventms.common.BaseEntity;
import com.ldi.eventms.event.model.Event;
import com.ldi.eventms.participant.model.Participant;
import com.ldi.eventms.user.model.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.Where;

import java.time.LocalDateTime;

@Entity
@Table(name = "scan_records")
@Where(clause = "deleted = false")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ScanRecord extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "participant_id")
    private Participant participant; // Can be null if QR code is completely invalid

    @Column(name = "scanned_code", length = 100)
    private String scannedCode; // Store what was actually scanned

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "scanner_id", nullable = false)
    private User scanner; // User who performed the scan

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "event_id")
    private Event event;

    @Column(nullable = false, length = 100)
    private String context; // MAIN_GATE, LUNCH_DAY1, etc.

    @Column(nullable = false)
    private boolean success;

    @Column(length = 500)
    private String message; // E.g., "Already checked in", "Invalid QR"

    @Column(name = "scanned_at", nullable = false)
    @Builder.Default
    private LocalDateTime scannedAt = LocalDateTime.now();
}
