import api from "./axios";

export const getSettings = async() => {
    const res = await api.get("/settings");
    return res.data;
};

export const getMaintenanceStatus = async() => {
    const res = await api.get("/settings/maintenance-status");
    return res.data;
};

export const updateSettings = async(data) => {
    const res = await api.put("/settings", data);
    return res.data;
};

export const getPermissions = async() => {
    const res = await api.get("/settings/permissions");
    return res.data;
};

export const updatePermissions = async(data) => {
    const res = await api.put("/settings/permissions", data);
    return res.data;
};

export const getRoles = async() => {
    const res = await api.get("/settings/roles");
    return res.data;
};

export const createRole = async(data) => {
    const res = await api.post("/settings/roles", data);
    return res.data;
};

export const updateRole = async(name, data) => {
    const res = await api.put(`/settings/roles/${name}`, data);
    return res.data;
};

export const deleteRole = async(name) => {
    const res = await api.delete(`/settings/roles/${name}`);
    return res.data;
};

export const getDatabaseStatus = async() => {
    const res = await api.get("/settings/database");
    return res.data;
};

export const testDatabaseConnection = async() => {
    const res = await api.post("/settings/database/test");
    return res.data;
};

export const changeUserRole = async(userId, roleName) => {
    const res = await api.put(`/settings/users/${userId}/role`, { roleName });
    return res.data;
};

export const changeRolePassword = async(roleName, newPassword) => {
    const res = await api.put(`/settings/roles/${roleName}/password`, { newPassword });
    return res.data;
};

export const updateUserRole = async(userId, role) => {
    const res = await api.put(`/settings/users/${userId}/role`, { role });
    return res.data;
};

export const changeUserPassword = async(userId, oldPassword, newPassword) => {
    const res = await api.put(`/settings/users/${userId}/password`, {
        oldPassword,
        newPassword,
    });
    return res.data;
};

export const getSurveyQuestions = async(surveyId) => {
    return await api.get(`/settings/surveys/${surveyId}/questions`);
};

export const createSurveyQuestion = async(surveyId, data) => {
    return await api.post(`/settings/surveys/${surveyId}/questions`, data);
};

export const updateSurveyQuestion = async(surveyId, questionId, data) => {
    return await api.put(`/settings/surveys/${surveyId}/questions/${questionId}`, data);
};

export const deleteSurveyQuestion = async(surveyId, questionId) => {
    return await api.delete(`/settings/surveys/${surveyId}/questions/${questionId}`);
};