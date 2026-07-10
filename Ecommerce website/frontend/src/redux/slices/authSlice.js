import { createSlice } from '@reduxjs/toolkit';

const token = localStorage.getItem('token') || null;
let user = null;
try {
  const cachedUser = localStorage.getItem('user');
  if (cachedUser) user = JSON.parse(cachedUser);
} catch (e) {
  console.error('Failed to parse cached user data', e);
}

const initialState = {
  token,
  user,
  isAuthenticated: !!token,
  loading: false,
  error: null
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    authStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    authSuccess: (state, action) => {
      state.loading = false;
      state.isAuthenticated = true;
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.error = null;
      localStorage.setItem('token', action.payload.token);
      localStorage.setItem('user', JSON.stringify(action.payload.user));
    },
    authFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    updateProfileSuccess: (state, action) => {
      if (state.user) {
        state.user.fullName = action.payload.fullName;
        state.user.phone = action.payload.phone;
        localStorage.setItem('user', JSON.stringify(state.user));
      }
    },
    updateAddressesSuccess: (state, action) => {
      if (state.user) {
        state.user.addresses = action.payload;
        localStorage.setItem('user', JSON.stringify(state.user));
      }
    },
    updateWishlistSuccess: (state, action) => {
      if (state.user) {
        state.user.wishlist = action.payload;
        localStorage.setItem('user', JSON.stringify(state.user));
      }
    },
    logout: (state) => {
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  }
});

export const {
  authStart,
  authSuccess,
  authFailure,
  updateProfileSuccess,
  updateAddressesSuccess,
  updateWishlistSuccess,
  logout
} = authSlice.actions;

export default authSlice.reducer;
