package com.ldi.eventms.survey.repository;

import com.ldi.eventms.survey.model.SurveyResponse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SurveyResponseRepository extends JpaRepository<SurveyResponse, Long> {
    List<SurveyResponse> findBySurveyId(Long surveyId);
    boolean existsBySurveyIdAndParticipantId(Long surveyId, Long participantId);
}
