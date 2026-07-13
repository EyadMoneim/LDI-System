import api from './axios';

export const registerParticipant = async(data) => {
    return api.post('/participants', data);
};

export const getParticipants = async(page = 0, size = 20) => {
    return api.get(`/participants?page=${page}&size=${size}`);
};

export const searchParticipants = async(query, page = 0, size = 20) => {
    return api.get(`/participants/search?query=${encodeURIComponent(query)}&page=${page}&size=${size}`);
};

export const getParticipantById = async(id) => {
    return api.get(`/participants/${id}`);
};

export const updateParticipant = async(id, data) => {
    return api.put(`/participants/${id}`, data);
};

export const getParticipantByUniqueCode = async(code) => {
    return api.get(`/participants/code/${code}`);
};

export const deleteParticipant = async(id) => {
    return api.delete(`/participants/${id}`);
};