package com.ldi.eventms.survey.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateSurveyRequest {
    @NotBlank(message = "Title is required")
    private String title;
    
    private String description;
}
