import axios from 'axios';

// Use environment variable for API URL
// In dev: Vite proxy handles /api → localhost:5000
// In prod: Direct connection to backend
const API_BASE_URL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
};

export const pulseAPI = {
  saveReading: (data) => api.post('/pulse/reading', data),
  getHistory: (page = 1, limit = 20) =>
    api.get(`/pulse/history?page=${page}&limit=${limit}`),
  getAnalytics: (days = 7) => api.get(`/pulse/analytics?days=${days}`),
  deleteReading: (id) => api.delete(`/pulse/reading/${id}`),
};

export default api;
