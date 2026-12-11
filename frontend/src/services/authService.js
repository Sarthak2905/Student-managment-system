// services/authService.js
import api from './api';

export const loginApi = (data) => api.post('/auth/login', data).then((r) => r.data);
export const registerApi = (data) => api.post('/auth/register', data).then((r) => r.data);
export const getMeApi = () => api.get('/auth/me').then((r) => r.data);
export const updateProfileApi = (data) => api.put('/auth/profile', data).then((r) => r.data);
export const changePasswordApi = (data) => api.put('/auth/password', data).then((r) => r.data);
