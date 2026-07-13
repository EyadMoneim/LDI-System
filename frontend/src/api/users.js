import api from "./axios";

export const getUsers = async (page = 0, size = 20) => {
  const res = await api.get(`/users?page=${page}&size=${size}`);
  return res.data;
};

export const searchUsers = async (query, page = 0, size = 20) => {
  const res = await api.get(
    `/users/search?query=${query}&page=${page}&size=${size}`
  );
  return res.data;
};

export const createUser = async (data) => {
  const res = await api.post("/users", data);
  return res.data;
};

export const updateUser = async (id, data) => {
  const res = await api.put(`/users/${id}`, data);
  return res.data;
};

export const deleteUser = async (id) => {
  const res = await api.delete(`/users/${id}`);
  return res.data;
};

export const getCurrentUser = async () => {
  const res = await api.get("/auth/me");
  return res.data;
};