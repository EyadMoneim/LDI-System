package com.ldi.eventms.dashboard.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardMetricsDTO {
    private long totalParticipants;
    private long checkedInParticipants;
    
    private long totalRooms;
    private long totalCapacity;
    private long totalOccupancy;
    private int occupancyRate;
    
    // In Phase 5 we'd add meal and activity stats here
    private long mealsServedToday;
    private long activeSurveys;
    
    private long totalStudents;
    private long checkedInStudents;
    
    private long totalSupervisors;
    private long checkedInSupervisors;
    
    private long totalDrivers;
    private long checkedInDrivers;
    
    private long totalOcs;
    private long checkedInOcs;

    // Added in Priority 4
    private long maleParticipants;
    private long femaleParticipants;
    private java.util.Map<String, Long> universityStats;
    private java.util.Map<String, Long> activityStats;
    
    // Added in Priority 6
    private long totalDoctors;
    private long checkedInDoctors;
    
    private long totalWorkers;
    private long checkedInWorkers;
}
