import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as vehicleApi from '../../api/vehicleApi.js';

/** Cart + checkout thunks (e-commerce domain). */
export const fetchCart = createAsyncThunk('cart/fetch', async (_, { rejectWithValue }) => {
  try {
    const res = await vehicleApi.fetchCart();
    return res.data.data; // { cart }
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Could not load cart');
  }
});

export const addToCart = createAsyncThunk(
  'cart/addItem',
  async ({ vehicleId, qty = 1 }, { rejectWithValue }) => {
    try {
      const res = await vehicleApi.addCartItem(vehicleId, qty);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Could not add item');
    }
  }
);

export const updateCartItem = createAsyncThunk(
  'cart/updateItem',
  async ({ vehicleId, qty }, { rejectWithValue }) => {
    try {
      const res = await vehicleApi.updateCartItem(vehicleId, qty);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Could not update item');
    }
  }
);

export const removeCartItem = createAsyncThunk(
  'cart/removeItem',
  async (vehicleId, { rejectWithValue }) => {
    try {
      const res = await vehicleApi.removeCartItem(vehicleId);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Could not remove item');
    }
  }
);

/**
 * Place the order from the cart.
 */
export const placeOrder = createAsyncThunk(
  'cart/placeOrder',
  async (payload, { rejectWithValue }) => {
    try {
      const orderRes = await vehicleApi.placeOrderApi(payload);
      return { order: orderRes.data.data.order };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Could not place order');
    }
  }
);

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [], totalAmount: 0, loading: false, error: null, lastOrder: null },
  reducers: {
    clearCartError: (state) => {
      state.error = null;
    },
    clearLastOrder: (state) => {
      state.lastOrder = null;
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
    const withCart = (state, action) => {
      state.loading = false;
      const cart = action.payload.cart || { items: [] };
      state.items = cart.items || [];
      state.totalAmount = (cart.items || []).reduce((s, i) => s + (i.price || 0) * (i.qty || 0), 0);
    };

    builder
      .addCase(fetchCart.pending, pending)
      .addCase(fetchCart.fulfilled, withCart)
      .addCase(fetchCart.rejected, rejected)
      .addCase(addToCart.pending, pending)
      .addCase(addToCart.fulfilled, withCart)
      .addCase(addToCart.rejected, rejected)
      .addCase(updateCartItem.pending, pending)
      .addCase(updateCartItem.fulfilled, withCart)
      .addCase(updateCartItem.rejected, rejected)
      .addCase(removeCartItem.pending, pending)
      .addCase(removeCartItem.fulfilled, withCart)
      .addCase(removeCartItem.rejected, rejected)
      .addCase(placeOrder.pending, pending)
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.items = [];
        state.totalAmount = 0;
        state.lastOrder = action.payload;
      })
      .addCase(placeOrder.rejected, rejected);
  },
});

export const { clearCartError, clearLastOrder } = cartSlice.actions;
export default cartSlice.reducer;
