package com.ldi.eventms.survey.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateSurveyQuestionRequest {
    @NotBlank(message = "Question text is required")
    private String text;
}
