package com.ldi.eventms.scan.service;

import com.ldi.eventms.audit.aspect.Auditable;
import com.ldi.eventms.participant.mapper.ParticipantMapper;
import com.ldi.eventms.participant.model.Participant;
import com.ldi.eventms.participant.repository.ParticipantRepository;
import com.ldi.eventms.event.model.Activity;
import com.ldi.eventms.event.model.ActivityAttendance;
import com.ldi.eventms.event.repository.ActivityRepository;
import com.ldi.eventms.event.repository.ActivityAttendanceRepository;
import com.ldi.eventms.meal.model.MealRecord;
import com.ldi.eventms.meal.repository.MealRecordRepository;
import com.ldi.eventms.room.dto.RoomDTO;
import com.ldi.eventms.room.model.RoomAssignment;
import com.ldi.eventms.room.repository.RoomAssignmentRepository;
import com.ldi.eventms.room.service.RoomAllocationService;
import com.ldi.eventms.scan.dto.ScanRequest;
import com.ldi.eventms.scan.dto.ScanResponse;
import com.ldi.eventms.scan.model.ScanRecord;
import com.ldi.eventms.scan.repository.ScanRecordRepository;
import com.ldi.eventms.scan.dto.DashboardUpdateEvent;
import com.ldi.eventms.user.model.User;
import com.ldi.eventms.user.repository.UserRepository;
import com.ldi.eventms.notification.service.SystemNotificationService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@org.springframework.transaction.annotation.Transactional(readOnly = true)
public class ScanService {

    private static final Logger log = LoggerFactory.getLogger(ScanService.class);

    private final ParticipantRepository participantRepository;
    private final RoomAllocationService roomAllocationService;
    private final RoomAssignmentRepository roomAssignmentRepository;
    private final ScanRecordRepository scanRecordRepository;
    private final UserRepository userRepository;
    private final MealRecordRepository mealRecordRepository;
    private final ActivityAttendanceRepository activityAttendanceRepository;
    private final ActivityRepository activityRepository;
    private final SimpMessagingTemplate messagingTemplate;
    private final SystemNotificationService systemNotificationService;

    @Transactional
    @Auditable(entityType = "Scan", action = "PROCESS_SCAN")
    public ScanResponse processScan(ScanRequest request) {
        log.info("Processing scan for code: {} at context: {}", request.getUniqueCode(), request.getContext());

        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User scanner = userRepository.findByUsername(username).orElseThrow();

        String code = request.getUniqueCode();
        Optional<Participant> participantOpt = participantRepository.findByUniqueCode(code);

        if (participantOpt.isEmpty()) {
            try {
                Integer number = Integer.parseInt(code);
                participantOpt = participantRepository.findByAssignedNumber(number);
            } catch (NumberFormatException e) {
                // Not an integer
            }
        }

        if (participantOpt.isEmpty()) {
            saveScanRecord(null, code, scanner, request.getContext(), false, "Invalid QR Code: Participant not found");
            return ScanResponse.builder()
                    .success(false)
                    .message("Invalid QR Code: Participant not found")
                    .status("INVALID_CODE")
                    .build();
        }

        Participant participant = participantOpt.get();

        if (!participant.isActive()) {
            saveScanRecord(participant, request.getUniqueCode(), scanner, request.getContext(), false, "Participant registration is inactive or deleted");
            return ScanResponse.builder()
                    .success(false)
                    .message("Participant registration is inactive or deleted")
                    .status("INACTIVE")
                    .build();
        }

        // Logic for Main Gate Check-in
        if ("MAIN_GATE".equalsIgnoreCase(request.getContext())) {
            ScanResponse response = processMainGateCheckIn(participant);
            saveScanRecord(participant, request.getUniqueCode(), scanner, request.getContext(), response.isSuccess(), response.getMessage());
            return response;
        }

        // Pre-requisite check: Must be checked in at MAIN_GATE to do anything else
        if (!participant.isCheckedIn()) {
            saveScanRecord(participant, request.getUniqueCode(), scanner, request.getContext(), false, "Participant has not checked in at MAIN_GATE yet");
            ScanResponse.ScanResponseBuilder builder = ScanResponse.builder()
                    .success(false)
                    .message("Please check-in at the MAIN GATE first")
                    .status("NOT_CHECKED_IN")
                    .participant(ParticipantMapper.toDTO(participant));
            populateMealStats(builder, request.getContext());
            return builder.build();
        }

        // Check for duplicates
        if (scanRecordRepository.existsByParticipantIdAndContextAndSuccessTrue(participant.getId(), request.getContext())) {
            saveScanRecord(participant, request.getUniqueCode(), scanner, request.getContext(), false, "Duplicate scan attempted");
            ScanResponse.ScanResponseBuilder builder = ScanResponse.builder()
                    .success(false)
                    .message("Already scanned for this context: " + request.getContext())
                    .status("DUPLICATE_SCAN")
                    .participant(ParticipantMapper.toDTO(participant));
            populateMealStats(builder, request.getContext());
            return builder.build();
        }

        // Logic for Meals
        if (request.getContext().startsWith("LUNCH_") || request.getContext().startsWith("DINNER_") || request.getContext().startsWith("BREAKFAST_") || request.getContext().startsWith("MEAL_")) {
            if (request.getContext().startsWith("MEAL_")) {
                try {
                    Long activityId = Long.parseLong(request.getContext().split("_")[1]);
                    Optional<Activity> activityOpt = activityRepository.findById(activityId);
                    if (activityOpt.isPresent()) {
                        Activity activity = activityOpt.get();
                        LocalDateTime now = LocalDateTime.now();
                        if (now.isBefore(activity.getStartTime()) || now.isAfter(activity.getEndTime())) {
                            saveScanRecord(participant, request.getUniqueCode(), scanner, request.getContext(), false, "Meal is outside scheduled time");
                            ScanResponse.ScanResponseBuilder builder = ScanResponse.builder()
                                    .success(false)
                                    .message("Meal is outside scheduled time")
                                    .status("OUTSIDE_TIME")
                                    .participant(ParticipantMapper.toDTO(participant));
                            populateMealStats(builder, request.getContext());
                            return builder.build();
                        }
                    }
                } catch (Exception e) {
                    log.warn("Could not validate time for meal context: {}", request.getContext());
                }
            }

            MealRecord mealRecord = MealRecord.builder()
                    .participantId(participant.getId())
                    .mealType(request.getContext())
                    .event(participant.getEvent())
                    .build();
            mealRecordRepository.save(mealRecord);

            saveScanRecord(participant, request.getUniqueCode(), scanner, request.getContext(), true, "Meal access granted");
            ScanResponse.ScanResponseBuilder builder = ScanResponse.builder()
                    .success(true)
                    .message("Meal access granted for " + request.getContext())
                    .participant(ParticipantMapper.toDTO(participant))
                    .status("MEAL_GRANTED");
            populateMealStats(builder, request.getContext());
            return builder.build();
        }

        // Logic for Activities
        if (request.getContext().startsWith("ACTIVITY_")) {
            try {
                Long activityId = Long.parseLong(request.getContext().split("_")[1]);
                
                Optional<Activity> activityOpt = activityRepository.findById(activityId);
                if (activityOpt.isPresent()) {
                    Activity activity = activityOpt.get();
                    LocalDateTime now = LocalDateTime.now();
                    if (now.isBefore(activity.getStartTime()) || now.isAfter(activity.getEndTime())) {
                        saveScanRecord(participant, request.getUniqueCode(), scanner, request.getContext(), false, "Activity is outside scheduled time");
                        return ScanResponse.builder()
                                .success(false)
                                .message("Activity is outside scheduled time")
                                .status("OUTSIDE_TIME")
                                .participant(ParticipantMapper.toDTO(participant))
                                .build();
                    }
                }
                
                ActivityAttendance attendance = ActivityAttendance.builder()
                        .activityId(activityId)
                        .participantId(participant.getId())
                        .build();
                activityAttendanceRepository.save(attendance);
            } catch (NumberFormatException | ArrayIndexOutOfBoundsException e) {
                log.warn("Could not parse activity ID from context: {}", request.getContext());
            }

            saveScanRecord(participant, request.getUniqueCode(), scanner, request.getContext(), true, "Activity attendance recorded");
            return ScanResponse.builder()
                    .success(true)
                    .message("Activity attendance recorded for " + request.getContext())
                    .participant(ParticipantMapper.toDTO(participant))
                    .status("ATTENDANCE_RECORDED")
                    .build();
        }
        
        saveScanRecord(participant, request.getUniqueCode(), scanner, request.getContext(), true, "Scan successful");
        return ScanResponse.builder()
                .success(true)
                .message("Scan successful at " + request.getContext())
                .participant(ParticipantMapper.toDTO(participant))
                .status("SUCCESS")
                .build();
    }

    private void saveScanRecord(Participant participant, String code, User scanner, String context, boolean success, String message) {
        ScanRecord record = ScanRecord.builder()
                .participant(participant)
                .scannedCode(code)
                .scanner(scanner)
                .event(participant != null ? participant.getEvent() : null)
                .context(context)
                .success(success)
                .message(message)
                .build();
        scanRecordRepository.save(record);

        // Broadcast to WebSocket clients
        DashboardUpdateEvent wsEvent = DashboardUpdateEvent.builder()
                .eventType("SCAN")
                .context(context)
                .participantName(participant != null ? participant.getFullName() : "Unknown")
                .participantCode(code)
                .success(success)
                .message(message)
                .timestamp(System.currentTimeMillis())
                .build();
        
        messagingTemplate.convertAndSend("/topic/dashboard", wsEvent);

        if (success) {
            String title = "New Scan: " + (participant != null ? participant.getFullName() : code);
            systemNotificationService.createAndBroadcast(
                title, 
                message + " (" + context + ")", 
                "INFO", 
                "SCAN", 
                context
            );
        }
    }

    private ScanResponse processMainGateCheckIn(Participant participant) {
        if (participant.isCheckedIn()) {
            // Already checked in, fetch their room to display it again
            RoomDTO existingRoom = null;
            Optional<RoomAssignment> assignment = roomAssignmentRepository.findByParticipantIdAndActiveTrue(participant.getId());
            if (assignment.isPresent()) {
                existingRoom = roomAllocationService.getRoomDetails(assignment.get().getRoomId());
            }

            return ScanResponse.builder()
                    .success(true) // Still success so UI shows the green screen, but warns it's a duplicate scan
                    .message("Participant is already checked in.")
                    .status("ALREADY_CHECKED_IN")
                    .participant(ParticipantMapper.toDTO(participant))
                    .assignedRoom(existingRoom)
                    .build();
        }

        // First time check-in
        participant.setCheckedIn(true);
        participant.setCheckedInAt(LocalDateTime.now());
        participantRepository.save(participant);

        // Trigger Room Allocation
        RoomDTO assignedRoom = roomAllocationService.allocateRoomForParticipant(participant.getId());

        log.info("Check-in successful for {}. Assigned Room: {}", participant.getUniqueCode(), assignedRoom.getRoomNumber());

        return ScanResponse.builder()
                .success(true)
                .message("Check-in successful. Room allocated.")
                .status("CHECKED_IN")
                .participant(ParticipantMapper.toDTO(participant))
                .assignedRoom(assignedRoom)
                .build();
    }

    public java.util.List<com.ldi.eventms.scan.dto.ScanRecordDTO> getHistoryByContext(String context) {
        return scanRecordRepository.findByContextAndSuccessTrueOrderByScannedAtDesc(context).stream()
                .map(record -> com.ldi.eventms.scan.dto.ScanRecordDTO.builder()
                        .id(record.getId())
                        .participant(ParticipantMapper.toDTO(record.getParticipant()))
                        .scannedCode(record.getScannedCode())
                        .context(record.getContext())
                        .success(record.isSuccess())
                        .message(record.getMessage())
                        .scanTime(record.getScannedAt())
                        .build())
                .collect(java.util.stream.Collectors.toList());
    }

    public java.util.Map<String, Object> getStatsByContext(String context) {
        long scannedCount = scanRecordRepository.countByContextAndSuccessTrue(context);
        long totalParticipants = participantRepository.count();
        return java.util.Map.of(
                "scannedCount", scannedCount,
                "totalParticipants", totalParticipants
        );
    }

    private void populateMealStats(ScanResponse.ScanResponseBuilder builder, String context) {
        if (context != null && (context.startsWith("LUNCH_") || context.startsWith("DINNER_") || context.startsWith("BREAKFAST_") || context.startsWith("MEAL_"))) {
            long served = mealRecordRepository.countByMealType(context);
            long total = participantRepository.count();
            long left = total - served;
            builder.mealType(context)
                   .mealsServed(served)
                   .mealsLeft(left >= 0 ? left : 0);
        }
    }

    public java.util.List<DashboardUpdateEvent> getRecentEvents() {
        return scanRecordRepository.findRecentScans(org.springframework.data.domain.PageRequest.of(0, 20)).stream()
                .map(record -> DashboardUpdateEvent.builder()
                        .eventType("SCAN")
                        .context(record.getContext())
                        .participantName(record.getParticipant() != null ? record.getParticipant().getFullName() : "Unknown")
                        .participantCode(record.getScannedCode())
                        .success(record.isSuccess())
                        .message(record.getMessage())
                        .timestamp(record.getScannedAt().atZone(java.time.ZoneId.systemDefault()).toInstant().toEpochMilli())
                        .build())
                .collect(java.util.stream.Collectors.toList());
    }
}
