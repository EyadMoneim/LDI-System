package com.ldi.eventms.event.service;

import com.ldi.eventms.event.dto.EventDTO;
import com.ldi.eventms.event.mapper.EventMapper;
import com.ldi.eventms.event.model.Event;
import com.ldi.eventms.event.repository.EventRepository;
import com.ldi.eventms.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class EventService {

    private final EventRepository eventRepository;

    public Page<EventDTO> getEvents(Pageable pageable) {
        return eventRepository.findAll(pageable).map(EventMapper::toDTO);
    }

    public Page<EventDTO> searchEvents(String query, Pageable pageable) {
        return eventRepository.search(query, pageable).map(EventMapper::toDTO);
    }

    public EventDTO getEventById(Long id) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found"));
        return EventMapper.toDTO(event);
    }

    public EventDTO getActiveEvent() {
        Event event = eventRepository.findByStatus("ACTIVE")
                .orElseThrow(() -> new ResourceNotFoundException("No active event found"));
        return EventMapper.toDTO(event);
    }

    @Transactional
    public EventDTO createEvent(EventDTO dto) {
        Event event = EventMapper.toEntity(dto);
        event = eventRepository.save(event);
        return EventMapper.toDTO(event);
    }

    @Transactional
    public EventDTO updateEvent(Long id, EventDTO dto) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found"));
        
        event.setName(dto.getName());
        event.setDescription(dto.getDescription());
        event.setStartDate(dto.getStartDate());
        event.setEndDate(dto.getEndDate());
        event.setStatus(dto.getStatus());
        
        return EventMapper.toDTO(event);
    }

    @Transactional
    public void deleteEvent(Long id) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found"));
        event.softDelete();
    }
}
