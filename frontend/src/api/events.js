import api from './axios';

export const getEvents = async(page = 0, size = 20) => {
    return await api.get(`/events?page=${page}&size=${size}`);
};

export const searchEvents = async(query, page = 0, size = 20) => {
    return await api.get(`/events?query=${query}&page=${page}&size=${size}`);
};

export const getActiveEvent = async() => {
    return await api.get('/events/active');
};

export const createEvent = async(data) => {
    return await api.post('/events', data);
};

export const updateEvent = async(id, data) => {
    return await api.put(`/events/${id}`, data);
};

export const deleteEvent = async(id) => {
    return await api.delete(`/events/${id}`);
};