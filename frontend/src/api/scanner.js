import api from './axios';

export const processScan = async (uniqueCode, context) => {
  return api.post('/scan', { uniqueCode, context });
};

export const getScanHistory = async (context) => {
  const res = await api.get(`/scan/history/${context}`);
  return res.data;
};

export const getScanStats = async (context) => {
  const res = await api.get(`/scan/stats/${context}`);
  return res.data;
};
