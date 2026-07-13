package com.ldi.eventms.room.service;

import com.ldi.eventms.audit.aspect.Auditable;
import com.ldi.eventms.exception.BusinessRuleException;
import com.ldi.eventms.exception.ResourceNotFoundException;
import com.ldi.eventms.participant.model.Participant;
import com.ldi.eventms.participant.repository.ParticipantRepository;
import com.ldi.eventms.room.dto.RoomDTO;
import com.ldi.eventms.room.dto.RoomOccupantDTO;
import com.ldi.eventms.room.model.Room;
import com.ldi.eventms.room.model.RoomAssignment;
import com.ldi.eventms.room.repository.RoomAssignmentRepository;
import com.ldi.eventms.room.repository.RoomRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import com.ldi.eventms.scan.dto.DashboardUpdateEvent;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RoomAllocationService {

    private static final Logger log = LoggerFactory.getLogger(RoomAllocationService.class);

    private final RoomRepository roomRepository;
    private final RoomAssignmentRepository roomAssignmentRepository;
    private final ParticipantRepository participantRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Value("${app.room.default-capacity:4}")
    private int defaultCapacity;

    /**
     * Core Algorithm: Allocates a room for a participant based on gender and role.
     * Uses optimistic locking implicitly via @Version on Room to handle concurrent allocations safely.
     */
    @Transactional
    @Auditable(entityType = "Room", action = "ALLOCATE")
    public RoomDTO allocateRoomForParticipant(Long participantId) {
        Participant participant = participantRepository.findById(participantId)
                .orElseThrow(() -> new ResourceNotFoundException("Participant", "id", participantId));

        if (roomAssignmentRepository.existsByParticipantIdAndActiveTrue(participantId)) {
            throw new BusinessRuleException("Participant already has an active room assignment");
        }

        String gender = participant.getGender();
        String role = participant.getParticipantRole();

        // 1. Find existing available rooms matching gender and role (fetches highest occupancy first to fill rooms)
        List<Room> availableRooms = roomRepository.findAvailableRooms(gender, role, PageRequest.of(0, 1));
        
        Room targetRoom;
        if (!availableRooms.isEmpty()) {
            targetRoom = availableRooms.get(0);
        } else {
            // 2. Auto-create a new room if none are available
            List<String> activeRoomNumbers = roomRepository.findAllActiveRoomNumbers();
            int nextRoomNum = getNextRoomNumber(activeRoomNumbers, gender);
            String newRoomNumber = "R-" + nextRoomNum;
            
            // Hard delete any existing soft-deleted room with this number to avoid unique constraint violation
            roomRepository.hardDeleteByRoomNumber(newRoomNumber);
            
            targetRoom = Room.builder()
                    .roomNumber(newRoomNumber)
                    .genderType(gender)
                    .roleType(role)
                    .capacity(defaultCapacity)
                    .currentOccupancy(0)
                    .active(true)
                    .build();
            
            targetRoom = roomRepository.save(targetRoom);
            log.info("Auto-created new room: {} for {} {}", targetRoom.getRoomNumber(), gender, role);
        }

        // 3. Assign participant to the room
        RoomAssignment assignment = RoomAssignment.builder()
                .participantId(participantId)
                .roomId(targetRoom.getId())
                .assignedAt(LocalDateTime.now())
                .active(true)
                .build();
        
        roomAssignmentRepository.save(assignment);

        // 4. Update room occupancy
        targetRoom.setCurrentOccupancy(targetRoom.getCurrentOccupancy() + 1);
        roomRepository.save(targetRoom);

        log.info("Assigned participant {} to room {}", participant.getUniqueCode(), targetRoom.getRoomNumber());

        broadcastRoomUpdate(targetRoom.getRoomNumber(), "Participant Auto-Assigned");

        return toDTO(targetRoom);
    }

    @Transactional
    @Auditable(entityType = "Room", action = "CREATE")
    public RoomDTO createRoom(com.ldi.eventms.room.dto.RoomCreateRequest request) {
        if (roomRepository.findByRoomNumber(request.getRoomNumber()).isPresent()) {
            throw new BusinessRuleException("Room number already exists.");
        }

        Room room = Room.builder()
                .roomNumber(request.getRoomNumber())
                .genderType(request.getGenderType())
                .roleType(request.getRoleType())
                .capacity(request.getCapacity())
                .currentOccupancy(0)
                .active(true)
                .build();

        Room savedRoom = roomRepository.save(room);
        log.info("Created manual room {}", savedRoom.getRoomNumber());
        return toDTO(savedRoom);
    }

    private int getNextRoomNumber(List<String> activeRoomNumbers, String gender) {
        int startNumber = "MALE".equalsIgnoreCase(gender) ? 201 : 301;
        List<Integer> existingNumbers = activeRoomNumbers.stream()
                .map(this::parseRoomNumber)
                .filter(Objects::nonNull)
                .filter(num -> num >= startNumber && num < startNumber + 100)
                .sorted()
                .collect(Collectors.toList());

        int nextRoomNum = startNumber;
        for (Integer number : existingNumbers) {
            if (number == nextRoomNum) {
                nextRoomNum++;
            } else if (number > nextRoomNum) {
                break;
            }
        }
        return nextRoomNum;
    }

    private Integer parseRoomNumber(String roomNumber) {
        if (roomNumber == null) {
            return null;
        }
        String digits = roomNumber.replaceAll("\\D+", "");
        if (digits.isEmpty()) {
            return null;
        }
        try {
            return Integer.parseInt(digits);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    /**
     * Manually override a room assignment.
     */
    @Transactional
    @Auditable(entityType = "Room", action = "REASSIGN")
    public RoomDTO reassignParticipant(Long participantId, Long targetRoomId, boolean overrideCapacity) {
        Participant participant = participantRepository.findById(participantId)
                .orElseThrow(() -> new ResourceNotFoundException("Participant", "id", participantId));

        Room targetRoom = roomRepository.findById(targetRoomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room", "id", targetRoomId));

        if (!targetRoom.isActive()) {
            throw new BusinessRuleException("Cannot reassign to an inactive room.");
        }

        if (!overrideCapacity && targetRoom.getCurrentOccupancy() >= targetRoom.getCapacity()) {
            throw new BusinessRuleException("Target room is at full capacity.");
        }

        // Find existing active assignment
        RoomAssignment oldAssignment = roomAssignmentRepository.findByParticipantIdAndActiveTrue(participantId)
                .orElse(null);

        if (oldAssignment != null) {
            if (oldAssignment.getRoomId().equals(targetRoomId)) {
                return toDTO(targetRoom); // Already in this room
            }
            
            oldAssignment.setActive(false);
            roomAssignmentRepository.save(oldAssignment);

            // Decrement old room
            Room oldRoom = roomRepository.findById(oldAssignment.getRoomId()).orElse(null);
            if (oldRoom != null && oldRoom.getCurrentOccupancy() > 0) {
                oldRoom.setCurrentOccupancy(oldRoom.getCurrentOccupancy() - 1);
                roomRepository.save(oldRoom);
            }
        }

        // Assign to new room
        RoomAssignment newAssignment = RoomAssignment.builder()
                .participantId(participantId)
                .roomId(targetRoomId)
                .assignedAt(LocalDateTime.now())
                .active(true)
                .build();
        roomAssignmentRepository.save(newAssignment);

        // Increment new room
        targetRoom.setCurrentOccupancy(targetRoom.getCurrentOccupancy() + 1);
        roomRepository.save(targetRoom);

        log.info("Manually reassigned participant {} to room {}", participant.getUniqueCode(), targetRoom.getRoomNumber());

        broadcastRoomUpdate(targetRoom.getRoomNumber(), "Participant Manually Reassigned");

        return toDTO(targetRoom);
    }

    @Transactional
    @Auditable(entityType = "Room", action = "UNASSIGN")
    public void unassignRoomFromParticipant(Long participantId) {
        RoomAssignment oldAssignment = roomAssignmentRepository.findByParticipantIdAndActiveTrue(participantId)
                .orElse(null);

        if (oldAssignment != null) {
            oldAssignment.setActive(false);
            oldAssignment.setDeleted(true);
            roomAssignmentRepository.save(oldAssignment);

            Room oldRoom = roomRepository.findById(oldAssignment.getRoomId()).orElse(null);
            if (oldRoom != null && oldRoom.getCurrentOccupancy() > 0) {
                oldRoom.setCurrentOccupancy(oldRoom.getCurrentOccupancy() - 1);
                roomRepository.save(oldRoom);
                broadcastRoomUpdate(oldRoom.getRoomNumber(), "Participant Unassigned (Deleted)");
            }
        }
    }
    
    @Transactional(readOnly = true)
    public String getParticipantRoomNumber(Long participantId) {
        return roomAssignmentRepository.findByParticipantIdAndActiveTrue(participantId)
                .flatMap(assignment -> roomRepository.findById(assignment.getRoomId()))
                .map(Room::getRoomNumber)
                .orElse(null);
    }
    
    @Transactional(readOnly = true)
    public RoomDTO getParticipantRoom(Long participantId) {
        return roomAssignmentRepository.findByParticipantIdAndActiveTrue(participantId)
                .flatMap(assignment -> roomRepository.findById(assignment.getRoomId()))
                .map(this::toDTO)
                .orElse(null);
    }

    
    private void broadcastRoomUpdate(String roomNumber, String msg) {
        DashboardUpdateEvent wsEvent = DashboardUpdateEvent.builder()
                .eventType("ROOM_UPDATE")
                .context(roomNumber)
                .message(msg)
                .timestamp(System.currentTimeMillis())
                .build();
        messagingTemplate.convertAndSend("/topic/dashboard", wsEvent);
    }

    @Transactional(readOnly = true)
    public RoomDTO getRoomDetails(Long roomId) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room", "id", roomId));

        RoomDTO dto = toDTO(room);

        // Fetch occupants
        List<RoomOccupantDTO> occupants = roomAssignmentRepository.findByRoomIdAndActiveTrue(roomId).stream()
                .map(assignment -> {
                    Participant p = participantRepository.findById(assignment.getParticipantId())
                            .orElseThrow(() -> new ResourceNotFoundException("Participant", "id", assignment.getParticipantId()));
                    return RoomOccupantDTO.builder()
                            .participantId(p.getId())
                            .fullName(p.getFullName())
                            .uniqueCode(p.getUniqueCode())
                            .university(p.getUniversity())
                            .assignedAt(assignment.getAssignedAt())
                            .build();
                })
                .collect(Collectors.toList());
        
        dto.setOccupants(occupants);
        return dto;
    }

    @Transactional(readOnly = true)
    public Page<RoomDTO> getAllRooms(Pageable pageable) {
        return roomRepository.findAll(pageable).map(this::toDTO);
    }

    @Transactional
    @Auditable(entityType = "Room", action = "DELETE")
    public void deleteRoom(Long roomId) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room", "id", roomId));

        // Unassign all active occupants
        List<RoomAssignment> activeAssignments = roomAssignmentRepository.findByRoomIdAndActiveTrue(roomId);
        for (RoomAssignment assignment : activeAssignments) {
            assignment.setActive(false);
            assignment.setDeleted(true);
            roomAssignmentRepository.save(assignment);
        }

        room.setCurrentOccupancy(0);
        room.setActive(false);
        room.setDeleted(true);
        roomRepository.save(room);

        log.info("Deleted room {} with {} occupants unassigned", room.getRoomNumber(), activeAssignments.size());
        broadcastRoomUpdate(room.getRoomNumber(), "Room Deleted");
    }

    @Transactional
    @Auditable(entityType = "Room", action = "DELETE_ALL")
    public void deleteAllRooms() {
        List<RoomAssignment> activeAssignments = roomAssignmentRepository.findAll();
        for (RoomAssignment assignment : activeAssignments) {
            assignment.setActive(false);
            assignment.setDeleted(true);
        }
        roomAssignmentRepository.saveAll(activeAssignments);

        List<Room> allRooms = roomRepository.findAll();
        for (Room room : allRooms) {
            room.setCurrentOccupancy(0);
            room.setActive(false);
            room.setDeleted(true);
        }
        roomRepository.saveAll(allRooms);
        
        log.info("Deleted all rooms and unassigned all occupants");
        broadcastRoomUpdate("ALL", "All Rooms Deleted");
    }

    @Transactional(readOnly = true)
    public Page<RoomDTO> searchRooms(String query, Pageable pageable) {
        return roomRepository.search(query, pageable).map(this::toDTO);
    }

    private RoomDTO toDTO(Room room) {
        return RoomDTO.builder()
                .id(room.getId())
                .roomNumber(room.getRoomNumber())
                .genderType(room.getGenderType())
                .roleType(room.getRoleType())
                .capacity(room.getCapacity())
                .currentOccupancy(room.getCurrentOccupancy())
                .active(room.isActive())
                .build();
    }
}
