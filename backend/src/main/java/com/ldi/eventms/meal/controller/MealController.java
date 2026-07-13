package com.ldi.eventms.meal.controller;

import com.ldi.eventms.common.ApiResponse;
import com.ldi.eventms.meal.model.MealRecord;
import com.ldi.eventms.meal.service.MealExportService;
import com.ldi.eventms.meal.service.MealService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

import com.ldi.eventms.meal.repository.ManualMealCountRepository;

@RestController
@RequestMapping("/meals")
@RequiredArgsConstructor
public class MealController {
    private final MealService mealService;
    private final MealExportService mealExportService;
    private final ManualMealCountRepository manualMealCountRepository;

    @GetMapping
    @PreAuthorize("hasAuthority('EVENT_READ')")
    public ResponseEntity<ApiResponse<List<MealRecord>>> getAllMeals() {
        return ResponseEntity.ok(ApiResponse.success(mealService.getAllMealRecords()));
    }

    @GetMapping("/export")
    @PreAuthorize("hasAuthority('EVENT_READ') or hasAuthority('MANAGE_MEALS')")
    public ResponseEntity<byte[]> exportRestaurant(@RequestParam(defaultValue = "LUNCH_DAY1") String context) {
        byte[] excelFile = mealExportService.exportMealRecordsToExcel(context);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"));
        headers.setContentDispositionFormData("attachment", "restaurant_" + context + ".xlsx");
        return ResponseEntity.ok().headers(headers).body(excelFile);
    }

    @GetMapping("/manual/{context}")
    @PreAuthorize("hasAuthority('EVENT_READ') or hasAuthority('MANAGE_MEALS')")
    public ResponseEntity<ApiResponse<com.ldi.eventms.meal.model.ManualMealCount>> getManualCount(@PathVariable String context) {
        com.ldi.eventms.meal.model.ManualMealCount count = manualMealCountRepository.findByMealContext(context)
                .orElse(com.ldi.eventms.meal.model.ManualMealCount.builder()
                        .mealContext(context).ocCount(0).doctorCount(0).workerCount(0).driverCount(0).externalCount(0).build());
        return ResponseEntity.ok(ApiResponse.success(count));
    }

    @PostMapping("/manual/{context}")
    @PreAuthorize("hasAuthority('MANAGE_MEALS')")
    public ResponseEntity<ApiResponse<com.ldi.eventms.meal.model.ManualMealCount>> updateManualCount(
            @PathVariable String context, 
            @RequestBody com.ldi.eventms.meal.model.ManualMealCount request) {
        
        com.ldi.eventms.meal.model.ManualMealCount count = manualMealCountRepository.findByMealContext(context)
                .orElse(com.ldi.eventms.meal.model.ManualMealCount.builder().mealContext(context).build());
        
        count.setOcCount(request.getOcCount());
        count.setDoctorCount(request.getDoctorCount());
        count.setWorkerCount(request.getWorkerCount());
        count.setDriverCount(request.getDriverCount());
        count.setExternalCount(request.getExternalCount());
        
        return ResponseEntity.ok(ApiResponse.success(manualMealCountRepository.save(count)));
    }
}
