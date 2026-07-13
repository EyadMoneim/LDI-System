package com.ldi.eventms.meal.model;

import com.ldi.eventms.common.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.Where;

@Entity
@Table(name = "meal_records", uniqueConstraints = {
        // A participant can only scan once for a specific meal (e.g. LUNCH_DAY1)
        @UniqueConstraint(columnNames = {"participant_id", "meal_type"})
})
@Where(clause = "deleted = false")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MealRecord extends BaseEntity {

    @Column(name = "participant_id", nullable = false)
    private Long participantId;

    // e.g. "LUNCH_DAY1", "DINNER_DAY1"
    @Column(name = "meal_type", nullable = false, length = 50)
    private String mealType;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "event_id")
    private com.ldi.eventms.event.model.Event event;
}
