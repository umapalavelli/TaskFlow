import axios from 'axios';
import { clearExpiredSession, shouldHandleUnauthorized } from './authSession.js';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });
api.interceptors.request.use(config => {
  const token = localStorage.getItem('taskflow_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use(
  response => response,
  error => {
    const status = error.response?.status;
    const url = error.config?.url;
    if (shouldHandleUnauthorized(status, url)) {
      clearExpiredSession();
    }
    return Promise.reject(error);
  }
);
export default api;
