import api from './axios';

export const getDashboardMetrics = async () => {
  return api.get('/dashboard/metrics');
};

export const getRecentScans = async () => {
  return api.get('/scan/recent');
};
