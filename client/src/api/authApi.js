import api from './axios.js';

/** Identity & account endpoints — auth, profile, notifications, admin user mgmt. */

// --- auth ---
export const register = (data) => api.post('/auth/register', data);
export const login = (data) => api.post('/auth/login', data);
export const googleLogin = (credential) => api.post('/auth/google', { credential });
export const logout = () => api.post('/auth/logout');
export const fetchMe = () => api.get('/auth/me');

// --- profile ---
export const updateProfile = (data) => api.patch('/users/me', data);

// --- notifications (user-scoped) ---
export const fetchNotifications = () => api.get('/notifications');
export const markNotificationRead = (id) => api.patch(`/notifications/${id}/read`);
export const markAllNotificationsRead = () => api.patch('/notifications/read-all');

// --- admin: user management ---
export const fetchUsers = (params) => api.get('/users', { params });
export const fetchUserById = (id) => api.get(`/users/${id}`);
export const updateUserRole = (id, role) => api.patch(`/users/${id}/role`, { role });
export const updateUserStatus = (id) => api.patch(`/users/${id}/status`);
