package com.ldi.eventms.survey.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SurveyResponseDTO {
    private Long id;
    private Long surveyId;
    private Long participantId;
    private String participantName;
    private int rating;
    private String comments;
    private String createdAt;
}
