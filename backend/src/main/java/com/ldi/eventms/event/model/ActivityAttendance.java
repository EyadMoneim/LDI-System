package com.ldi.eventms.event.model;

import com.ldi.eventms.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.*;
import org.hibernate.annotations.Where;

@Entity
@Table(name = "activity_attendance", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"activity_id", "participant_id"})
})
@Where(clause = "deleted = false")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ActivityAttendance extends BaseEntity {

    @Column(name = "activity_id", nullable = false)
    private Long activityId;

    @Column(name = "participant_id", nullable = false)
    private Long participantId;
}
