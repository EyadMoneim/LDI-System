package com.ldi.eventms.event.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.ldi.eventms.event.model.Activity;

@Repository
public interface ActivityRepository extends JpaRepository<Activity, Long> {
    Optional<Activity> findByName(String name);

    @Query(value = "SELECT * FROM activities WHERE name = :name", nativeQuery = true)
    Optional<Activity> findAnyByName(@Param("name") String name);

    @org.springframework.data.jpa.repository.Query("SELECT a.name, COUNT(att) FROM Activity a LEFT JOIN ActivityAttendance att ON a.id = att.activityId AND att.deleted = false WHERE a.deleted = false GROUP BY a.name")
    java.util.List<Object[]> getActivityAttendanceStats();

    @org.springframework.data.jpa.repository.Query("SELECT a FROM Activity a WHERE a.status = 'SCHEDULED' AND a.startTime <= :now AND a.deleted = false")
    java.util.List<Activity> findActivitiesToStart(@org.springframework.data.repository.query.Param("now") java.time.LocalDateTime now);
}
