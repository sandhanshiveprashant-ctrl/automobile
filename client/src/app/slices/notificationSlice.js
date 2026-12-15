import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as authApi from '../../api/authApi.js';
import { getApiError } from '../../utils/apiError.js';

export const fetchNotifications = createAsyncThunk(
  'notifications/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const res = await authApi.fetchNotifications();
      return res.data.data;
    } catch (err) {
      return rejectWithValue(getApiError(err, 'Could not load notifications'));
    }
  }
);

export const markNotificationRead = createAsyncThunk(
  'notifications/markRead',
  async (id, { rejectWithValue }) => {
    try {
      const res = await authApi.markNotificationRead(id);
      return res.data.data.notification;
    } catch (err) {
      return rejectWithValue(getApiError(err, 'Could not update notification'));
    }
  }
);

export const markAllNotificationsRead = createAsyncThunk(
  'notifications/markAll',
  async (_, { rejectWithValue }) => {
    try {
      await authApi.markAllNotificationsRead();
      return true;
    } catch (err) {
      return rejectWithValue(getApiError(err, 'Could not mark notifications read'));
    }
  }
);

const notificationSlice = createSlice({
  name: 'notifications',
  initialState: { items: [], unread: 0, loading: false },
  reducers: {
    clearNotifications: (state) => {
      state.items = [];
      state.unread = 0;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.items = action.payload.notifications || [];
        state.unread = action.payload.unread || 0;
        state.loading = false;
      })
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchNotifications.rejected, (state) => {
        state.loading = false;
      })
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        const idx = state.items.findIndex((n) => n._id === action.payload._id);
        if (idx !== -1) state.items[idx] = action.payload;
        state.unread = state.items.filter((n) => !n.isRead).length;
      })
      .addCase(markAllNotificationsRead.fulfilled, (state) => {
        state.items = state.items.map((n) => ({ ...n, isRead: true }));
        state.unread = 0;
      });
  },
});

export const { clearNotifications } = notificationSlice.actions;
export default notificationSlice.reducer;
