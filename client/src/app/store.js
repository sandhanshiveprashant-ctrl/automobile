import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice.js';
import cartReducer from './slices/cartSlice.js';
import vehicleReducer from './slices/vehicleSlice.js';
import bookingReducer from './slices/bookingSlice.js';
import notificationReducer from './slices/notificationSlice.js';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    vehicles: vehicleReducer,
    bookings: bookingReducer,
    notifications: notificationReducer,
  },
});
