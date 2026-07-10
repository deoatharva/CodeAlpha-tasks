import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  orders: [],
  activeOrder: null,
  loading: false,
  error: null
};

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    ordersStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    ordersSuccess: (state, action) => {
      state.loading = false;
      state.orders = action.payload;
    },
    ordersFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    activeOrderSuccess: (state, action) => {
      state.loading = false;
      state.activeOrder = action.payload;
    },
    createOrderSuccess: (state, action) => {
      state.loading = false;
      state.orders.unshift(action.payload);
      state.activeOrder = action.payload;
    },
    clearActiveOrder: (state) => {
      state.activeOrder = null;
    }
  }
});

export const {
  ordersStart,
  ordersSuccess,
  ordersFailure,
  activeOrderSuccess,
  createOrderSuccess,
  clearActiveOrder
} = orderSlice.actions;

export default orderSlice.reducer;
