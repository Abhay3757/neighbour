import api from './api';

export const getNotifications = ()    => api.get('/notifications');
export const markAllRead      = ()    => api.put('/notifications/read');
export const markOneRead      = (id)  => api.put(`/notifications/${id}/read`);
