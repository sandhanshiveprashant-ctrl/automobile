import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as vehicleApi from '../../api/vehicleApi.js';

/** Store browsing thunks — list with filters + detail. */
export const fetchVehicles = createAsyncThunk(
  'vehicles/fetchList',
  async (params = {}, { rejectWithValue }) => {
    try {
      const res = await vehicleApi.fetchVehicles(params);
      return res.data.data; // { vehicles, total, page, pages }
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Could not load vehicles');
    }
  }
);

export const fetchVehicle = createAsyncThunk(
  'vehicles/fetchOne',
  async (id, { rejectWithValue }) => {
    try {
      const res = await vehicleApi.fetchVehicle(id);
      return res.data.data; // { vehicle }
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Vehicle not found');
    }
  }
);

export const fetchBrands = createAsyncThunk('vehicles/fetchBrands', async (_, { rejectWithValue }) => {
  try {
    const res = await vehicleApi.fetchBrands();
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Could not load brands');
  }
});

export const fetchCategories = createAsyncThunk(
  'vehicles/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const res = await vehicleApi.fetchCategories();
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Could not load categories');
    }
  }
);

const vehicleSlice = createSlice({
  name: 'vehicles',
  initialState: {
    list: [],
    vehicle: null,
    brands: [],
    categories: [],
    total: 0,
    page: 1,
    pages: 1,
    filters: {},
    loading: false,
    error: null,
  },
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = {};
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVehicles.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchVehicles.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload.vehicles;
        state.total = action.payload.total;
        state.page = action.payload.page;
        state.pages = action.payload.pages;
      })
      .addCase(fetchVehicles.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchVehicle.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.vehicle = null;
      })
      .addCase(fetchVehicle.fulfilled, (state, action) => {
        state.loading = false;
        state.vehicle = action.payload.vehicle;
      })
      .addCase(fetchVehicle.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchBrands.fulfilled, (state, action) => {
        state.brands = action.payload.brands;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload.categories;
      });
  },
});

export const { setFilters, clearFilters } = vehicleSlice.actions;
export default vehicleSlice.reducer;
