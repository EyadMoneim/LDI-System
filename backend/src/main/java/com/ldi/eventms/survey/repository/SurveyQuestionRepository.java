package com.ldi.eventms.survey.repository;

import com.ldi.eventms.survey.model.SurveyQuestion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SurveyQuestionRepository extends JpaRepository<SurveyQuestion, Long> {
    List<SurveyQuestion> findBySurveyId(Long surveyId);
    Optional<SurveyQuestion> findByIdAndSurveyId(Long id, Long surveyId);
}
