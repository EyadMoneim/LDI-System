package com.ldi.eventms.meal.repository;

import com.ldi.eventms.meal.model.ManualMealCount;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ManualMealCountRepository extends JpaRepository<ManualMealCount, Long> {
    Optional<ManualMealCount> findByMealContext(String mealContext);
}
