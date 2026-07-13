package com.ldi.eventms.participant.model;

import com.ldi.eventms.common.BaseEntity;
import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.*;
import org.hibernate.annotations.Where;

import java.time.LocalDateTime;

/**
 * Event Participant entity (e.g., Student, Supervisor, Driver).
 * These are the people attending the event, receiving QR codes, and being assigned rooms.
 */
@Entity
@Table(name = "participants")
@Where(clause = "deleted = false")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Participant extends BaseEntity {

    @NotBlank
    @Column(name = "unique_code", nullable = false, length = 20)
    private String uniqueCode;

    @NotBlank
    @Column(name = "full_name", nullable = false, length = 100)
    private String fullName;

    @NotBlank
    @Column(nullable = false, length = 20)
    private String gender; // MALE, FEMALE

    @NotBlank
    @Column(name = "national_id", nullable = false, length = 50)
    private String nationalId;

    @NotBlank
    @Email
    @Column(nullable = false, length = 100)
    private String email;

    @Column(name = "mobile_number", length = 20)
    private String mobileNumber;

    @NotBlank
    @Column(nullable = false, length = 100)
    private String university;

    @NotBlank
    @Column(name = "participant_role", nullable = false, length = 50)
    private String participantRole; // STUDENT, SUPERVISOR, DRIVER, OC

    @Column(name = "assigned_number")
    private Integer assignedNumber;

    @Column(name = "qr_code_data", length = 100)
    private String qrCodeData;

    @Column(name = "checked_in", nullable = false)
    @Builder.Default
    private boolean checkedIn = false;

    @Column(name = "checked_in_at")
    private LocalDateTime checkedInAt;

    @Column(nullable = false)
    @Builder.Default
    private boolean active = true;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "event_id")
    private com.ldi.eventms.event.model.Event event;
}
