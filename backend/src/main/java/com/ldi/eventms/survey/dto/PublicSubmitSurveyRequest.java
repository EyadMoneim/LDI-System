package com.ldi.eventms.survey.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class PublicSubmitSurveyRequest {
    @NotNull
    private Long surveyId;

    @NotBlank(message = "National ID is required")
    private String nationalId;

    @Min(1)
    @Max(5)
    private int rating;

    private String comments;
}
