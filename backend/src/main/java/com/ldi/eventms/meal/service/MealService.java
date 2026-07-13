package com.ldi.eventms.meal.service;

import com.ldi.eventms.meal.model.MealRecord;
import com.ldi.eventms.meal.repository.MealRecordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MealService {
    private final MealRecordRepository mealRecordRepository;

    public List<MealRecord> getAllMealRecords() {
        return mealRecordRepository.findAll();
    }
}
