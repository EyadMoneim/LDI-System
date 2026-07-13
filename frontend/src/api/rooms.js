import api from './axios';

export const getRooms = async(page = 0, size = 50) => {
    return api.get(`/rooms?page=${page}&size=${size}`);
};

export const searchRooms = async(query, page = 0, size = 50) => {
    return api.get(`/rooms/search?query=${encodeURIComponent(query)}&page=${page}&size=${size}`);
};

export const getRoomDetails = async(id) => {
    return api.get(`/rooms/${id}`);
};

export const allocateRoom = async(participantId) => {
    return api.post(`/rooms/allocate/${participantId}`);
};

export const reassignRoom = async(participantId, targetRoomId, overrideCapacity = false) => {
    return api.put(`/rooms/reassign/${participantId}?targetRoomId=${targetRoomId}&overrideCapacity=${overrideCapacity}`);
};

export const createRoom = async(roomData) => {
    return api.post('/rooms', roomData);
};

export const deleteRoom = async(id) => {
    return await api.delete(`/rooms/${id}`);
};

export const deleteAllRooms = async() => {
    return await api.delete('/rooms/all');
};