// services/api.js
// One shared Axios instance for every API call.
import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL || ''; // '' = same origin (Vite proxy)
export const TOKEN_KEY = 'sms_token';

const api = axios.create({ baseURL: `${API_URL}/api` });

// Attach the JWT to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the token is invalid/expired, log the user out everywhere
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const isAuthCall = error.config?.url?.startsWith('/auth/login') || error.config?.url?.startsWith('/auth/register');
    if (error.response?.status === 401 && !isAuthCall) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event('auth:logout'));
    }
    return Promise.reject(error);
  }
);

// Helper: turn any Axios error into a readable message
export const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  (error?.code === 'ERR_NETWORK' ? 'Cannot reach the server. Is the backend running?' : error?.message) ||
  'Something went wrong';

// Helper: field-level errors from the backend ({ email: '...', phone: '...' })
export const getFieldErrors = (error) => error?.response?.data?.errors || {};

// Build a full URL for an uploaded image path like "uploads/abc.jpg"
export const imageUrl = (path) => (path ? `${API_URL}/${path.replace(/^\//, '')}` : '');

export default api;
