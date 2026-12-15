import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as authApi from '../../api/authApi.js';
import { getApiError } from '../../utils/apiError.js';

const readJSON = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
};

const persist = ({ user, token }) => {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
};

/** Auth thunks — credentials live here, not in components. */
export const loginUser = createAsyncThunk('auth/login', async (payload, { rejectWithValue }) => {
  try {
    const res = await authApi.login(payload);
    return res.data.data; // { user, token }
  } catch (err) {
    return rejectWithValue(getApiError(err, 'Login failed'));
  }
});

export const googleLoginUser = createAsyncThunk(
  'auth/google',
  async (credential, { rejectWithValue }) => {
    try {
      const res = await authApi.googleLogin(credential);
      return res.data.data; // { user, token }
    } catch (err) {
      return rejectWithValue(getApiError(err, 'Google sign-in failed'));
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (payload, { rejectWithValue }) => {
    try {
      const res = await authApi.register(payload);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(getApiError(err, 'Registration failed'));
    }
  }
);

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  await authApi.logout().catch(() => {});
});

export const fetchMe = createAsyncThunk('auth/me', async (_, { rejectWithValue }) => {
  try {
    const res = await authApi.fetchMe();
    return res.data.data;
  } catch (err) {
    return rejectWithValue(getApiError(err, 'Session expired'));
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: readJSON('user'),
    token: localStorage.getItem('token'),
    loading: false,
    error: null,
  },
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    const pending = (state) => {
      state.loading = true;
      state.error = null;
    };
    const rejected = (state, action) => {
      state.loading = false;
      state.error = action.payload;
    };
    const authed = (state, action) => {
      state.loading = false;
      state.user = action.payload.user;
      state.token = action.payload.token;
      persist(action.payload);
    };

    builder
      .addCase(loginUser.pending, pending)
      .addCase(loginUser.fulfilled, authed)
      .addCase(loginUser.rejected, rejected)
      .addCase(googleLoginUser.pending, pending)
      .addCase(googleLoginUser.fulfilled, authed)
      .addCase(googleLoginUser.rejected, rejected)
      .addCase(registerUser.pending, pending)
      .addCase(registerUser.fulfilled, authed)
      .addCase(registerUser.rejected, rejected)
      .addCase(fetchMe.pending, pending)
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        localStorage.setItem('user', JSON.stringify(action.payload.user));
      })
      .addCase(fetchMe.rejected, (state) => {
        state.loading = false;
        state.user = null;
        state.token = null;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
