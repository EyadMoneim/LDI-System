package com.ldi.eventms.meal.repository;

import com.ldi.eventms.meal.model.MealRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface MealRecordRepository extends JpaRepository<MealRecord, Long> {
    boolean existsByParticipantIdAndMealType(Long participantId, String mealType);
    long countByMealType(String mealType);
}
