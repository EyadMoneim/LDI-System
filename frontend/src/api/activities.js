import api from './axios';

export const getActivities = async() => {
    return api.get('/activities');
};

export const getActivityById = async(id) => {
    return api.get(`/activities/${id}`);
};

export const createActivity = async(data) => {
    return api.post('/activities', data);
};

export const updateActivity = async(id, data) => {
    return api.put(`/activities/${id}`, data);
};

export const deleteActivity = async(id) => {
    return api.delete(`/activities/${id}`);
};