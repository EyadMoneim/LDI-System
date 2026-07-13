package com.ldi.eventms.scan.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ScanRequest {

    @NotBlank(message = "Unique code from QR is required")
    private String uniqueCode;

    // e.g. "MAIN_GATE", "LUNCH_DAY1", "ACTIVITY_A"
    @NotBlank(message = "Scan context/location is required")
    private String context; 
}
