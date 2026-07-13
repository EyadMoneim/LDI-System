package com.ldi.eventms.meal.model;

import com.ldi.eventms.common.BaseEntity;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;
import org.hibernate.annotations.Where;

@Entity
@Table(name = "manual_meal_counts")
@Data
@EqualsAndHashCode(callSuper = true)
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Where(clause = "deleted = false")
public class ManualMealCount extends BaseEntity {
    private String mealContext; // e.g. LUNCH_DAY1
    private int ocCount;
    private int doctorCount;
    private int workerCount;
    private int driverCount;
    private int externalCount;
}
