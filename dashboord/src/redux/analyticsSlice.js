import { createSlice } from '@reduxjs/toolkit';

const analyticsSlice = createSlice({
  name: 'analytics',
  initialState: {
    summary: null,
    loading: false,
    error: null,
    hasFetched: false,
  },
  reducers: {
    setAnalyticsLoading: (state, action) => {
      state.loading = action.payload;
    },
    setAnalyticsError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },
    setAnalyticsSummary: (state, action) => {
      state.summary = action.payload;
      state.hasFetched = true;
      state.loading = false;
      state.error = null;
    },
  },
});

export const {
  setAnalyticsLoading,
  setAnalyticsError,
  setAnalyticsSummary,
} = analyticsSlice.actions;

export default analyticsSlice.reducer;
