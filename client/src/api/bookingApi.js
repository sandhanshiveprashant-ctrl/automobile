import api from './axios.js';

/** Garage endpoints — services, slots, bookings, mechanic workflow. */

// --- service catalog ---
export const fetchServices = (params) => api.get('/services', { params });
export const fetchService = (id) => api.get(`/services/${id}`);
export const createService = (formData) => api.post('/services', formData);
export const updateService = (id, formData) => api.put(`/services/${id}`, formData);
export const deleteService = (id) => api.delete(`/services/${id}`);

// --- slots & bookings ---
export const fetchSlots = (date, service) => api.get('/bookings/slots', { params: { date, service } });
export const createBookingApi = (payload) => api.post('/bookings', payload);
export const fetchMyBookings = () => api.get('/bookings');
export const cancelMyBooking = (id) => api.patch(`/bookings/${id}/cancel`);
export const fetchMyServiceRecords = () => api.get('/mechanics/records/mine');
export const fetchServiceRecords = () => api.get('/mechanics/records');

// --- admin: bookings + staff assignment ---
export const fetchAllBookings = (params) => api.get('/bookings/admin/all', { params });
export const fetchMechanics = () => api.get('/mechanics');
export const assignMechanic = (bookingId, mechanicId) =>
  api.patch('/mechanics/assign', { bookingId, mechanicId });

// --- mechanic: schedule & work updates ---
export const fetchMySchedule = () => api.get('/mechanics/schedule');
export const updateBookingStatus = (id, status) =>
  api.patch(`/mechanics/bookings/${id}/status`, { status });
export const completeService = (id, payload) =>
  api.post(`/mechanics/bookings/${id}/complete`, payload);
