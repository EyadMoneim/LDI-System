package com.ldi.eventms.event.repository;

import com.ldi.eventms.event.model.ActivityAttendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ActivityAttendanceRepository extends JpaRepository<ActivityAttendance, Long> {
    boolean existsByActivityIdAndParticipantId(Long activityId, Long participantId);
    long countByActivityId(Long activityId);
}
