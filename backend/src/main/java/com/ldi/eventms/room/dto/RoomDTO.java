package com.ldi.eventms.room.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RoomDTO {
    private Long id;
    private String roomNumber;
    private String genderType;
    private String roleType;
    private int capacity;
    private int currentOccupancy;
    private boolean active;
    
    // Optional field, populated when requesting room details
    private List<RoomOccupantDTO> occupants;
}
