import api from './api';

export const createBooking    = (data)         => api.post('/bookings', data);
export const getMyBookings    = (params)       => api.get('/bookings', { params });
export const getBookingById   = (id)           => api.get(`/bookings/${id}`);
export const updateBookingStatus = (id, status) => api.put(`/bookings/${id}/status`, { status });
