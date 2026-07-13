import api from './axios';

export const login = async (username, password) => {
  return api.post('/auth/login', { username, password });
};

export const getMe = async () => {
  return api.get('/auth/me');
};
