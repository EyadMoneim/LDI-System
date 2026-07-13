package com.ldi.eventms.room.controller;

import com.ldi.eventms.common.ApiResponse;
import com.ldi.eventms.room.dto.RoomCreateRequest;
import com.ldi.eventms.room.dto.RoomDTO;
import com.ldi.eventms.room.service.RoomAllocationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/rooms")
@RequiredArgsConstructor
public class RoomController {

    private final RoomAllocationService roomAllocationService;

    @GetMapping
    @PreAuthorize("hasAuthority('ROOM_READ')")
    public ResponseEntity<ApiResponse<List<RoomDTO>>> getAllRooms(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        Page<RoomDTO> result = roomAllocationService.getAllRooms(
                PageRequest.of(page, size, Sort.by("roomNumber").ascending()));
        return ResponseEntity.ok(ApiResponse.paginated(
                result.getContent(), result.getNumber(), result.getTotalPages(), result.getTotalElements()));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('ROOM_READ')")
    public ResponseEntity<ApiResponse<RoomDTO>> getRoomDetails(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(roomAllocationService.getRoomDetails(id)));
    }

    @GetMapping("/search")
    @PreAuthorize("hasAuthority('ROOM_WRITE')")
    public ResponseEntity<ApiResponse<List<RoomDTO>>> searchRooms(
            @RequestParam String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        Page<RoomDTO> result = roomAllocationService.searchRooms(query,
                PageRequest.of(page, size, Sort.by("roomNumber").ascending()));
        return ResponseEntity.ok(ApiResponse.paginated(
                result.getContent(), result.getNumber(), result.getTotalPages(), result.getTotalElements()));
    }

    /**
     * Endpoint to manually trigger room allocation for a participant.
     * Normally this is called automatically during the first check-in scan.
     */
    @PostMapping("/allocate/{participantId}")
    @PreAuthorize("hasAuthority('ROOM_WRITE')")
    public ResponseEntity<ApiResponse<RoomDTO>> allocateRoom(@PathVariable Long participantId) {
        RoomDTO room = roomAllocationService.allocateRoomForParticipant(participantId);
        return ResponseEntity.ok(ApiResponse.success("Room allocated successfully", room));
    }

    /**
     * Endpoint to manually override and move a participant to a specific room.
     */
    @PutMapping("/reassign/{participantId}")
    @PreAuthorize("hasAuthority('ROOM_WRITE')")
    public ResponseEntity<ApiResponse<RoomDTO>> reassignParticipant(
            @PathVariable Long participantId,
            @RequestParam Long targetRoomId,
            @RequestParam(defaultValue = "false") boolean overrideCapacity) {
        RoomDTO room = roomAllocationService.reassignParticipant(participantId, targetRoomId, overrideCapacity);
        return ResponseEntity.ok(ApiResponse.success("Participant reassigned successfully", room));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ROOM_WRITE')")
    public ResponseEntity<ApiResponse<RoomDTO>> createRoom(@Valid @RequestBody RoomCreateRequest request) {
        RoomDTO room = roomAllocationService.createRoom(request);
        return ResponseEntity.ok(ApiResponse.success("Room created successfully", room));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ROOM_WRITE')")
    public ResponseEntity<ApiResponse<Void>> deleteRoom(@PathVariable Long id) {
        roomAllocationService.deleteRoom(id);
        return ResponseEntity.ok(ApiResponse.success("Room deleted successfully"));
    }

    @DeleteMapping("/all")
    @PreAuthorize("hasAuthority('ROOM_WRITE')")
    public ResponseEntity<ApiResponse<Void>> deleteAllRooms() {
        roomAllocationService.deleteAllRooms();
        return ResponseEntity.ok(ApiResponse.success("All rooms deleted successfully"));
    }
}
