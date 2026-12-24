import { createSlice } from '@reduxjs/toolkit';

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, isLoggedIn: false, isLoading: true, toast: null },
  reducers: {
    setUser(state, action) {
      state.user = action.payload;
      state.isLoggedIn = true;
      state.isLoading = false;
    },
    clearAuth(state) {
      state.user = null;
      state.isLoggedIn = false;
      state.isLoading = false;
    },
    showToast(state, action) {
      state.toast = action.payload;
    },
    clearToast(state) {
      state.toast = null;
    },
  },
});

export const { setUser, clearAuth, showToast, clearToast } = authSlice.actions;
export default authSlice.reducer;
