package com.ldi.eventms.survey.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class SubmitSurveyResponseRequest {
    @NotNull
    private Long surveyId;

    @NotNull
    private Long participantId;

    @Min(1)
    @Max(5)
    private int rating;

    private String comments;
}
