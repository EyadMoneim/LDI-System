package com.ldi.eventms.dashboard.service;

import com.ldi.eventms.dashboard.dto.DashboardMetricsDTO;
import com.ldi.eventms.participant.repository.ParticipantRepository;
import com.ldi.eventms.room.repository.RoomRepository;
import com.ldi.eventms.meal.repository.MealRecordRepository;
import com.ldi.eventms.event.repository.ActivityRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardService {

    private final ParticipantRepository participantRepository;
    private final RoomRepository roomRepository;
    private final MealRecordRepository mealRecordRepository;
    private final ActivityRepository activityRepository;

    public DashboardMetricsDTO getMetrics() {
        long totalParticipants = participantRepository.count();
        long checkedIn = participantRepository.countByCheckedInTrue();
        
        long totalRooms = roomRepository.countTotalRooms();
        Long occupancyObj = roomRepository.sumTotalOccupancy();
        Long capacityObj = roomRepository.sumTotalCapacity();
        
        long totalOccupancy = occupancyObj != null ? occupancyObj : 0;
        long totalCapacity = capacityObj != null ? capacityObj : 0;
        
        int occupancyRate = totalCapacity > 0 ? (int) ((totalOccupancy * 100) / totalCapacity) : 0;

        long totalStudents = participantRepository.countByParticipantRoleIgnoreCase("STUDENT");
        long checkedInStudents = participantRepository.countByParticipantRoleIgnoreCaseAndCheckedInTrue("STUDENT");
        
        long totalSupervisors = participantRepository.countByParticipantRoleIgnoreCase("SUPERVISOR");
        long checkedInSupervisors = participantRepository.countByParticipantRoleIgnoreCaseAndCheckedInTrue("SUPERVISOR");
        
        long totalDrivers = participantRepository.countByParticipantRoleIgnoreCase("DRIVER");
        long checkedInDrivers = participantRepository.countByParticipantRoleIgnoreCaseAndCheckedInTrue("DRIVER");

        long totalOcs = participantRepository.countByParticipantRoleIgnoreCase("OC");
        long checkedInOcs = participantRepository.countByParticipantRoleIgnoreCaseAndCheckedInTrue("OC");

        long maleCount = participantRepository.countByGenderIgnoreCase("MALE");
        long femaleCount = participantRepository.countByGenderIgnoreCase("FEMALE");

        long totalDoctors = participantRepository.countByParticipantRoleIgnoreCase("DOCTOR");
        long checkedInDoctors = participantRepository.countByParticipantRoleIgnoreCaseAndCheckedInTrue("DOCTOR");
        
        long totalWorkers = participantRepository.countByParticipantRoleIgnoreCase("WORKER");
        long checkedInWorkers = participantRepository.countByParticipantRoleIgnoreCaseAndCheckedInTrue("WORKER");

        java.util.List<Object[]> uniResults = participantRepository.countByUniversity();
        java.util.Map<String, Long> uniStats = new java.util.HashMap<>();
        for (Object[] result : uniResults) {
            String uni = (String) result[0];
            Long count = (Long) result[1];
            if (uni != null) {
                uniStats.put(uni, count);
            }
        }

        java.util.List<Object[]> actResults = activityRepository.getActivityAttendanceStats();
        java.util.Map<String, Long> actStats = new java.util.HashMap<>();
        for (Object[] result : actResults) {
            String act = (String) result[0];
            Long count = (Long) result[1];
            if (act != null) {
                actStats.put(act, count);
            }
        }

        return DashboardMetricsDTO.builder()
                .totalParticipants(totalParticipants)
                .checkedInParticipants(checkedIn)
                .totalRooms(totalRooms)
                .totalCapacity(totalCapacity)
                .totalOccupancy(totalOccupancy)
                .occupancyRate(occupancyRate)
                .mealsServedToday(mealRecordRepository.count())
                .activeSurveys(0) // Placeholder
                .totalStudents(totalStudents)
                .checkedInStudents(checkedInStudents)
                .totalSupervisors(totalSupervisors)
                .checkedInSupervisors(checkedInSupervisors)
                .totalDrivers(totalDrivers)
                .checkedInDrivers(checkedInDrivers)
                .totalOcs(totalOcs)
                .checkedInOcs(checkedInOcs)
                .totalDoctors(totalDoctors)
                .checkedInDoctors(checkedInDoctors)
                .totalWorkers(totalWorkers)
                .checkedInWorkers(checkedInWorkers)
                .maleParticipants(maleCount)
                .femaleParticipants(femaleCount)
                .universityStats(uniStats)
                .activityStats(actStats)
                .build();
    }
}
