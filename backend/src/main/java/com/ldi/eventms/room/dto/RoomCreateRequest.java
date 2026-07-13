package com.ldi.eventms.room.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RoomCreateRequest {

    @NotBlank(message = "Room number is required")
    private String roomNumber;

    @NotBlank(message = "Gender type is required")
    @Pattern(regexp = "^(MALE|FEMALE)$", message = "Gender type must be MALE or FEMALE")
    private String genderType;

    @NotBlank(message = "Role type is required")
    @Pattern(regexp = "^(STUDENT|SUPERVISOR|DRIVER)$", message = "Role type must be STUDENT, SUPERVISOR, or DRIVER")
    private String roleType;

    @Min(value = 1, message = "Capacity must be at least 1")
    @Max(value = 4, message = "Capacity cannot exceed 4")
    private int capacity;
}
