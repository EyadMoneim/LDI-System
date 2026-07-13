import api from './axios';

export const getRecentNotifications = async () => {
  // التعديل هنا: إضافة /api/v1
  const response = await api.get('/api/v1/notifications');
  return response.data;
};

export const markNotificationsAsRead = async () => {
  // التعديل هنا: إضافة /api/v1
  const response = await api.post('/api/v1/notifications/mark-read');
  return response.data;
};