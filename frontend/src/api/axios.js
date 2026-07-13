import axios from 'axios';

// Create base instance
const api = axios.create({
    baseURL: '/api/v1',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor to handle global errors (e.g., 401 Unauthorized)
api.interceptors.response.use(
    (response) => response.data, // Strip the outer axios response, just return our ApiResponse wrapper
    (error) => {
        if (error.response && error.response.status === 401) {
            // Auto-logout on 401
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.dispatchEvent(new Event('auth-error'));
        }
        return Promise.reject(error.response ? error.response.data : { message: 'Network Error' });
    }
);

export default api;