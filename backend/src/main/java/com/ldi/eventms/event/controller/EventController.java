package com.ldi.eventms.event.controller;

import com.ldi.eventms.common.ApiResponse;
import com.ldi.eventms.event.dto.EventDTO;
import com.ldi.eventms.event.service.EventService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/events")
@RequiredArgsConstructor
public class EventController {

    private final EventService eventService;

    @GetMapping
    @PreAuthorize("hasAuthority('EVENT_READ')")
    public ResponseEntity<ApiResponse<Page<EventDTO>>> getEvents(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String query) {
        Page<EventDTO> events = (query != null && !query.trim().isEmpty())
                ? eventService.searchEvents(query, PageRequest.of(page, size))
                : eventService.getEvents(PageRequest.of(page, size));

        return ResponseEntity.ok(ApiResponse.paginated(events, events.getNumber(), events.getTotalPages(), events.getTotalElements()));
    }

    @GetMapping("/active")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<EventDTO>> getActiveEvent() {
        return ResponseEntity.ok(ApiResponse.success(eventService.getActiveEvent()));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('EVENT_READ')")
    public ResponseEntity<ApiResponse<EventDTO>> getEvent(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(eventService.getEventById(id)));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('EVENT_WRITE')")
    public ResponseEntity<ApiResponse<EventDTO>> createEvent(@Valid @RequestBody EventDTO request) {
        return ResponseEntity.ok(ApiResponse.success("Event created successfully", eventService.createEvent(request)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('EVENT_WRITE')")
    public ResponseEntity<ApiResponse<EventDTO>> updateEvent(@PathVariable Long id, @Valid @RequestBody EventDTO request) {
        return ResponseEntity.ok(ApiResponse.success("Event updated successfully", eventService.updateEvent(id, request)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('EVENT_WRITE')")
    public ResponseEntity<ApiResponse<Void>> deleteEvent(@PathVariable Long id) {
        eventService.deleteEvent(id);
        return ResponseEntity.ok(ApiResponse.success("Event deleted successfully"));
    }
}
