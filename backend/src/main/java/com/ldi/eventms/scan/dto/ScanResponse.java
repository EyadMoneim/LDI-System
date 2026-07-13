package com.ldi.eventms.scan.dto;

import com.ldi.eventms.participant.dto.ParticipantDTO;
import com.ldi.eventms.room.dto.RoomDTO;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ScanResponse {
    
    private boolean success;
    private String message;
    private ParticipantDTO participant;
    
    // Will be populated if the scan triggers a room allocation (e.g. MAIN_GATE check-in)
    private RoomDTO assignedRoom;
    
    // e.g., "ALREADY_CHECKED_IN", "INVALID_CODE", "SUCCESS"
    private String status; 

    // Meal stats fields
    private String mealType;
    private Long mealsServed;
    private Long mealsLeft;
}
