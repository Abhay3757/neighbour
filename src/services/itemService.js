import api from './api';

export const getItems = (params) => api.get('/items', { params });
export const getItemById = (id) => api.get(`/items/${id}`);
export const getMyItems = () => api.get('/items/my-items');

export const createItem = (formData) =>
  api.post('/items', formData, { headers: { 'Content-Type': 'multipart/form-data' } });

export const updateItem = (id, formData) =>
  api.put(`/items/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });

export const deleteItem = (id) => api.delete(`/items/${id}`);
