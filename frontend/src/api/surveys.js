import api from './axios';

export const getSurveys = async () => {
  return await api.get('/surveys');
};

export const getSurveyResponses = async (surveyId) => {
  return await api.get(`/surveys/${surveyId}/responses`);
};

export const submitSurveyResponse = async (data) => {
  return await api.post('/surveys/responses', data);
};

export const createSurvey = async (data) => {
  return await api.post('/surveys', data);
};
