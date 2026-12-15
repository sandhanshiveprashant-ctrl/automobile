import axios from 'axios';

/**
 * Shared axios instance for every endpoint module.
 * baseURL '/api' goes through the Vite dev proxy (or any reverse proxy).
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    if (status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      const path = window.location.pathname;
      const isAuthCall = url.includes('/auth/login') || url.includes('/auth/register');
      if (!isAuthCall && path !== '/login' && path !== '/register') {
        window.location.assign(`/login?from=${encodeURIComponent(path)}`);
      }
    }
    return Promise.reject(error);
  }
);

export default api;
