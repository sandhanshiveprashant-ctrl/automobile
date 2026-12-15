import api from './axios.js';

/** E-commerce endpoints — vehicles, catalog, cart, orders. */

// --- vehicles & catalog ---
export const fetchVehicles = (params) => api.get('/vehicles', { params });
export const fetchVehicle = (id) => api.get(`/vehicles/${id}`);
export const fetchBrands = () => api.get('/vehicles/brands');
export const fetchCategories = () => api.get('/vehicles/categories');

// --- admin: store CRUD ---
export const createVehicle = (formData) => api.post('/vehicles', formData);
export const updateVehicle = (id, formData) => api.put(`/vehicles/${id}`, formData);
export const deleteVehicle = (id) => api.delete(`/vehicles/${id}`);
export const createBrand = (data) => api.post('/vehicles/brands', data);
export const createCategory = (data) => api.post('/vehicles/categories', data);

// --- cart ---
export const fetchCart = () => api.get('/cart');
export const addCartItem = (vehicleId, qty = 1) => api.post('/cart/items', { vehicleId, qty });
export const updateCartItem = (vehicleId, qty) => api.patch(`/cart/items/${vehicleId}`, { qty });
export const removeCartItem = (vehicleId) => api.delete(`/cart/items/${vehicleId}`);
export const clearCartApi = () => api.delete('/cart');

// --- orders ---
export const placeOrderApi = (payload) => api.post('/orders', payload);
export const fetchMyOrders = () => api.get('/orders');
export const fetchOrder = (id) => api.get(`/orders/${id}`);
export const cancelOrder = (id) => api.patch(`/orders/${id}/cancel`);

// --- admin: orders + dashboard stats ---
export const fetchAllOrders = (params) => api.get('/orders/admin/all', { params });
export const updateOrderStatus = (id, status) => api.patch(`/orders/${id}/status`, { status });
export const fetchDashboardStats = () => api.get('/admin/stats');
