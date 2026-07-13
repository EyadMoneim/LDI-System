package com.ldi.eventms.room.model;

import com.ldi.eventms.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.*;
import org.hibernate.annotations.Where;

import java.time.LocalDateTime;

@Entity
@Table(name = "room_assignments", uniqueConstraints = {
        // A participant can only have one active room assignment
        @UniqueConstraint(columnNames = {"participant_id", "active"})
})
@Where(clause = "deleted = false")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RoomAssignment extends BaseEntity {

    @Column(name = "participant_id", nullable = false)
    private Long participantId;

    @Column(name = "room_id", nullable = false)
    private Long roomId;

    @Column(name = "assigned_at", nullable = false)
    private LocalDateTime assignedAt;

    @Column(nullable = false)
    @Builder.Default
    private boolean active = true;
}
