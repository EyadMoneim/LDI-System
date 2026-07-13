package com.ldi.eventms.event.mapper;

import com.ldi.eventms.event.dto.EventDTO;
import com.ldi.eventms.event.model.Event;
import org.springframework.stereotype.Component;

@Component
public class EventMapper {

    public static EventDTO toDTO(Event event) {
        if (event == null) {
            return null;
        }
        return EventDTO.builder()
                .id(event.getId())
                .name(event.getName())
                .description(event.getDescription())
                .startDate(event.getStartDate())
                .endDate(event.getEndDate())
                .status(event.getStatus())
                .build();
    }

    public static Event toEntity(EventDTO dto) {
        if (dto == null) {
            return null;
        }
        return Event.builder()
                .name(dto.getName())
                .description(dto.getDescription())
                .startDate(dto.getStartDate())
                .endDate(dto.getEndDate())
                .status(dto.getStatus() != null ? dto.getStatus() : "DRAFT")
                .build();
    }
}
