import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as bookingApi from '../../api/bookingApi.js';

/** Garage thunks — service catalog, slot availability, appointments. */
export const fetchServices = createAsyncThunk(
  'bookings/fetchServices',
  async (_, { rejectWithValue }) => {
    try {
      const res = await bookingApi.fetchServices();
      return res.data.data; // { services }
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Could not load services');
    }
  }
);

export const fetchSlots = createAsyncThunk(
  'bookings/fetchSlots',
  async ({ date, service }, { rejectWithValue }) => {
    try {
      const res = await bookingApi.fetchSlots(date, service);
      return res.data.data; // { date, service, span, slots }
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Could not load slots');
    }
  }
);

export const createBooking = createAsyncThunk(
  'bookings/create',
  async (payload, { rejectWithValue }) => {
    try {
      const res = await bookingApi.createBookingApi(payload);
      return res.data.data; // { booking }
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Booking failed');
    }
  }
);

export const fetchMyBookings = createAsyncThunk(
  'bookings/fetchMine',
  async (_, { rejectWithValue }) => {
    try {
      const res = await bookingApi.fetchMyBookings();
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Could not load bookings');
    }
  }
);

export const cancelBooking = createAsyncThunk(
  'bookings/cancel',
  async (id, { rejectWithValue }) => {
    try {
      const res = await bookingApi.cancelMyBooking(id);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Could not cancel booking');
    }
  }
);

const bookingSlice = createSlice({
  name: 'bookings',
  initialState: {
    services: [],
    slots: [],
    bookings: [],
    lastBooking: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearBookingError: (state) => {
      state.error = null;
    },
    clearLastBooking: (state) => {
      state.lastBooking = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchServices.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchServices.fulfilled, (state, action) => {
        state.loading = false;
        state.services = action.payload.services;
      })
      .addCase(fetchServices.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchSlots.fulfilled, (state, action) => {
        state.slots = action.payload.slots;
      })
      .addCase(fetchSlots.rejected, (state, action) => {
        state.slots = [];
        state.error = action.payload;
      })
      .addCase(createBooking.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createBooking.fulfilled, (state, action) => {
        state.loading = false;
        state.lastBooking = action.payload.booking;
      })
      .addCase(createBooking.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchMyBookings.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMyBookings.fulfilled, (state, action) => {
        state.loading = false;
        state.bookings = action.payload.bookings;
      })
      .addCase(fetchMyBookings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(cancelBooking.fulfilled, (state, action) => {
        const idx = state.bookings.findIndex((b) => b._id === action.payload.booking._id);
        if (idx !== -1) state.bookings[idx] = action.payload.booking;
      });
  },
});

export const { clearBookingError, clearLastBooking } = bookingSlice.actions;
export default bookingSlice.reducer;
