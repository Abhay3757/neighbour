import api from './api';

export const register = (data) => api.post('/auth/register', data);
export const login    = (data) => api.post('/auth/login', data);
export const getMe    = ()     => api.get('/auth/me');
export const updateProfile = (data) => {
  const formData = data instanceof FormData ? data : (() => {
    const fd = new FormData();
    Object.entries(data).forEach(([k, v]) => v !== undefined && fd.append(k, v));
    return fd;
  })();
  return api.put('/auth/profile', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};
export const getUserProfile = (id) => api.get(`/auth/users/${id}`);
