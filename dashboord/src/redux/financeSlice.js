import { createSlice } from '@reduxjs/toolkit';

const financeSlice = createSlice({
  name: 'finance',
  initialState: {
    summary: null,
    records: [],
    filterStatus: 'All',
    loading: false,
    saving: false,
    error: null,
    hasFetched: false,
  },
  reducers: {
    setFinanceLoading: (state, action) => {
      state.loading = action.payload;
    },
    setFinanceSaving: (state, action) => {
      state.saving = action.payload;
    },
    setFinanceError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
      state.saving = false;
    },
    setFinanceDashboard: (state, action) => {
      state.summary = action.payload?.summary || null;
      state.records = action.payload?.records || [];
      state.hasFetched = true;
      state.loading = false;
      state.saving = false;
      state.error = null;
    },
    setFinanceFilter: (state, action) => {
      state.filterStatus = action.payload;
    },
  },
});

export const {
  setFinanceLoading,
  setFinanceSaving,
  setFinanceError,
  setFinanceDashboard,
  setFinanceFilter,
} = financeSlice.actions;

export default financeSlice.reducer;
