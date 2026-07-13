package com.ldi.eventms.event.scheduler;

import com.ldi.eventms.event.model.Activity;
import com.ldi.eventms.event.model.ActivityStatus;
import com.ldi.eventms.event.repository.ActivityRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
public class ActivityScheduler {

    private static final Logger log = LoggerFactory.getLogger(ActivityScheduler.class);
    private final ActivityRepository activityRepository;

    /**
     * Runs every minute to update the status of activities based on their start and end times.
     */
    @Scheduled(cron = "0 * * * * *")
    @Transactional
    public void updateActivityStatuses() {
        LocalDateTime now = LocalDateTime.now();
        
        List<Activity> activeActivities = activityRepository.findAll().stream()
                .filter(Activity::isActive)
                .filter(a -> a.getStatus() != ActivityStatus.COMPLETED)
                .toList();

        for (Activity activity : activeActivities) {
            ActivityStatus oldStatus = activity.getStatus();
            ActivityStatus newStatus = oldStatus;

            if (now.isAfter(activity.getEndTime())) {
                newStatus = ActivityStatus.COMPLETED;
            } else if (now.isAfter(activity.getStartTime()) && now.isBefore(activity.getEndTime())) {
                newStatus = ActivityStatus.IN_PROGRESS;
            }

            if (oldStatus != newStatus) {
                activity.setStatus(newStatus);
                activityRepository.save(activity);
                log.info("Updated activity {} status: {} -> {}", activity.getName(), oldStatus, newStatus);
            }
        }
    }
}
