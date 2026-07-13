package com.ldi.eventms.event.service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ldi.eventms.event.dto.ActivityDTO;
import com.ldi.eventms.event.model.Activity;
import com.ldi.eventms.event.model.Event;
import com.ldi.eventms.event.repository.ActivityRepository;
import com.ldi.eventms.event.repository.EventRepository;
import com.ldi.eventms.exception.DuplicateResourceException;
import com.ldi.eventms.exception.ResourceNotFoundException;
import com.ldi.eventms.notification.service.SystemNotificationService;
import com.ldi.eventms.scan.dto.DashboardUpdateEvent;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ActivityService {
    private final ActivityRepository activityRepository;
    private final EventRepository eventRepository;
    private final SimpMessagingTemplate messagingTemplate;
    private final SystemNotificationService systemNotificationService;

    @Scheduled(fixedRate = 60000)
    @Transactional
    public void checkUpcomingActivities() {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        List<Activity> upcoming = activityRepository.findActivitiesToStart(now);
        for (Activity activity : upcoming) {
            activity.setStatus(com.ldi.eventms.event.model.ActivityStatus.IN_PROGRESS);
            activityRepository.save(activity);

            DashboardUpdateEvent wsEvent = DashboardUpdateEvent.builder()
                    .eventType("ACTIVITY_START")
                    .context(String.valueOf(activity.getId()))
                    .message(activity.getName() + " is starting now!")
                    .timestamp(System.currentTimeMillis())
                    .build();
            messagingTemplate.convertAndSend("/topic/notifications", wsEvent);

            systemNotificationService.createAndBroadcast(
                "Activity Starting",
                activity.getName() + " is starting now!",
                "INFO",
                "ACTIVITY_START",
                String.valueOf(activity.getId())
            );
        }
    }

    public List<ActivityDTO> getAllActivities() {
        return activityRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public ActivityDTO getActivityById(Long id) {
        Activity activity = activityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Activity", "id", id));
        return toDTO(activity);
    }

    @Transactional
    public ActivityDTO createActivity(ActivityDTO request) {
        Event event = null;
        if (request.getEventId() != null) {
            event = eventRepository.findById(request.getEventId())
                    .orElseThrow(() -> new ResourceNotFoundException("Event", "id", request.getEventId()));
        }

        activityRepository.findAnyByName(request.getName()).ifPresent(existingActivity -> {
            if (!existingActivity.isDeleted()) {
                throw new DuplicateResourceException("Activity", "name", request.getName());
            }
        });

        Activity activity;
        Optional<Activity> existingDeletedActivity = activityRepository.findAnyByName(request.getName());
        if (existingDeletedActivity.isPresent() && existingDeletedActivity.get().isDeleted()) {
            activity = existingDeletedActivity.get();
            activity.setDeleted(false);
            activity.setDescription(request.getDescription());
            activity.setActivityType(request.getActivityType());
            activity.setStartTime(request.getStartTime());
            activity.setEndTime(request.getEndTime());
            activity.setActive(request.isActive());
            activity.setStatus(request.getStatus() != null ? request.getStatus() : com.ldi.eventms.event.model.ActivityStatus.SCHEDULED);
            activity.setEvent(event);
        } else {
            activity = Activity.builder()
                    .name(request.getName())
                    .description(request.getDescription())
                    .activityType(request.getActivityType())
                    .startTime(request.getStartTime())
                    .endTime(request.getEndTime())
                    .active(request.isActive())
                    .status(request.getStatus() != null ? request.getStatus() : com.ldi.eventms.event.model.ActivityStatus.SCHEDULED)
                    .event(event)
                    .build();
        }
        
        Activity savedActivity = activityRepository.save(activity);

        systemNotificationService.createAndBroadcast(
            "New Activity Added",
            "Activity '" + savedActivity.getName() + "' has been scheduled.",
            "SUCCESS",
            "ACTIVITY_ADDED",
            String.valueOf(savedActivity.getId())
        );

        return toDTO(savedActivity);
    }

    @Transactional
    public ActivityDTO updateActivity(Long id, ActivityDTO request) {
        Activity activity = activityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Activity", "id", id));
        
        activity.setName(request.getName());
        activity.setDescription(request.getDescription());
        activity.setActivityType(request.getActivityType());
        activity.setStartTime(request.getStartTime());
        activity.setEndTime(request.getEndTime());
        activity.setActive(request.isActive());
        
        if (request.getStatus() != null) {
            activity.setStatus(request.getStatus());
        }

        if (request.getEventId() != null) {
            Event event = eventRepository.findById(request.getEventId())
                    .orElseThrow(() -> new ResourceNotFoundException("Event", "id", request.getEventId()));
            activity.setEvent(event);
        } else {
            activity.setEvent(null);
        }

        Activity updatedActivity = activityRepository.save(activity);

        systemNotificationService.createAndBroadcast(
            "Activity Updated",
            "Activity '" + updatedActivity.getName() + "' was updated.",
            "INFO",
            "ACTIVITY_UPDATED",
            String.valueOf(updatedActivity.getId())
        );

        return toDTO(updatedActivity);
    }

    @Transactional
    public void deleteActivity(Long id) {
        Activity activity = activityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Activity", "id", id));
        activity.setDeleted(true);
        activityRepository.save(activity);

        systemNotificationService.createAndBroadcast(
            "Activity Deleted",
            "Activity '" + activity.getName() + "' was removed.",
            "WARNING",
            "ACTIVITY_DELETED",
            String.valueOf(activity.getId())
        );
    }

    private ActivityDTO toDTO(Activity activity) {
        return ActivityDTO.builder()
                .id(activity.getId())
                .name(activity.getName())
                .description(activity.getDescription())
                .activityType(activity.getActivityType())
                .startTime(activity.getStartTime())
                .endTime(activity.getEndTime())
                .active(activity.isActive())
                .status(activity.getStatus())
                .eventId(activity.getEvent() != null ? activity.getEvent().getId() : null)
                .build();
    }
}
