package com.ldi.eventms.survey.service;

import com.ldi.eventms.survey.dto.CreateSurveyQuestionRequest;
import com.ldi.eventms.survey.dto.SubmitSurveyResponseRequest;
import com.ldi.eventms.survey.dto.SurveyQuestionDTO;
import com.ldi.eventms.survey.dto.SurveyResponseDTO;
import com.ldi.eventms.survey.dto.UpdateSurveyQuestionRequest;
import com.ldi.eventms.survey.model.Survey;
import com.ldi.eventms.survey.model.SurveyQuestion;
import com.ldi.eventms.survey.model.SurveyResponse;
import com.ldi.eventms.survey.repository.SurveyQuestionRepository;
import com.ldi.eventms.survey.repository.SurveyRepository;
import com.ldi.eventms.survey.repository.SurveyResponseRepository;
import com.ldi.eventms.participant.model.Participant;
import com.ldi.eventms.participant.repository.ParticipantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SurveyService {
    private final SurveyRepository surveyRepository;
    private final SurveyResponseRepository surveyResponseRepository;
    private final SurveyQuestionRepository surveyQuestionRepository;
    private final ParticipantRepository participantRepository;

    public List<Survey> getAllSurveys() {
        return surveyRepository.findAll();
    }

    @Transactional
    public Survey createSurvey(com.ldi.eventms.survey.dto.CreateSurveyRequest request) {
        Survey survey = Survey.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .active(true)
                .build();
        return surveyRepository.save(survey);
    }

    public List<SurveyQuestionDTO> getQuestionsBySurveyId(Long surveyId) {
        return surveyQuestionRepository.findBySurveyId(surveyId).stream()
                .map(this::toQuestionDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public SurveyQuestionDTO createQuestion(Long surveyId, CreateSurveyQuestionRequest request) {
        Survey survey = findSurveyOrThrow(surveyId);
        SurveyQuestion question = SurveyQuestion.builder()
                .text(request.getText())
                .survey(survey)
                .build();
        return toQuestionDTO(surveyQuestionRepository.save(question));
    }

    @Transactional
    public SurveyQuestionDTO updateQuestion(Long surveyId, Long questionId, UpdateSurveyQuestionRequest request) {
        SurveyQuestion question = surveyQuestionRepository.findByIdAndSurveyId(questionId, surveyId)
                .orElseThrow(() -> new IllegalArgumentException("Survey question not found"));
        question.setText(request.getText());
        return toQuestionDTO(surveyQuestionRepository.save(question));
    }

    @Transactional
    public void deleteQuestion(Long surveyId, Long questionId) {
        SurveyQuestion question = surveyQuestionRepository.findByIdAndSurveyId(questionId, surveyId)
                .orElseThrow(() -> new IllegalArgumentException("Survey question not found"));
        question.softDelete();
        surveyQuestionRepository.save(question);
    }

    @Transactional
    public SurveyResponseDTO submitResponse(SubmitSurveyResponseRequest request) {
        if (surveyResponseRepository.existsBySurveyIdAndParticipantId(request.getSurveyId(), request.getParticipantId())) {
            throw new IllegalArgumentException("Participant has already submitted a response for this survey");
        }

        Survey survey = surveyRepository.findById(request.getSurveyId())
                .orElseThrow(() -> new IllegalArgumentException("Survey not found"));

        Participant participant = participantRepository.findById(request.getParticipantId())
                .orElseThrow(() -> new IllegalArgumentException("Participant not found"));

        SurveyResponse response = SurveyResponse.builder()
                .survey(survey)
                .participant(participant)
                .rating(request.getRating())
                .comments(request.getComments())
                .build();

        SurveyResponse saved = surveyResponseRepository.save(response);
        return toDTO(saved);
    }

    @Transactional
    public SurveyResponseDTO submitPublicResponse(com.ldi.eventms.survey.dto.PublicSubmitSurveyRequest request) {
        Participant participant = participantRepository.findByNationalId(request.getNationalId())
                .orElseThrow(() -> new IllegalArgumentException("Invalid National ID"));

        if (surveyResponseRepository.existsBySurveyIdAndParticipantId(request.getSurveyId(), participant.getId())) {
            throw new IllegalArgumentException("You have already submitted a response for this survey");
        }

        Survey survey = surveyRepository.findById(request.getSurveyId())
                .orElseThrow(() -> new IllegalArgumentException("Survey not found"));

        SurveyResponse response = SurveyResponse.builder()
                .survey(survey)
                .participant(participant)
                .rating(request.getRating())
                .comments(request.getComments())
                .build();

        SurveyResponse saved = surveyResponseRepository.save(response);
        return toDTO(saved);
    }

    public List<SurveyResponseDTO> getResponsesBySurveyId(Long surveyId) {
        return surveyResponseRepository.findBySurveyId(surveyId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    private SurveyQuestionDTO toQuestionDTO(SurveyQuestion question) {
        return SurveyQuestionDTO.builder()
                .id(question.getId())
                .text(question.getText())
                .surveyId(question.getSurvey().getId())
                .build();
    }

    private Survey findSurveyOrThrow(Long surveyId) {
        return surveyRepository.findById(surveyId)
                .orElseThrow(() -> new IllegalArgumentException("Survey not found"));
    }

    private SurveyResponseDTO toDTO(SurveyResponse response) {
        return SurveyResponseDTO.builder()
                .id(response.getId())
                .surveyId(response.getSurvey().getId())
                .participantId(response.getParticipant().getId())
                .participantName(response.getParticipant().getFullName())
                .rating(response.getRating())
                .comments(response.getComments())
                .createdAt(response.getCreatedAt() != null ? response.getCreatedAt().toString() : null)
                .build();
    }
}
