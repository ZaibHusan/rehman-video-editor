import { configureStore } from '@reduxjs/toolkit';
import analyticsReducer from './analyticsSlice.js';
import authReducer from './authSlice.js';
import cmsReducer from './cmsSlice.js';
import financeReducer from './financeSlice.js';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    analytics: analyticsReducer,
    cms: cmsReducer,
    finance: financeReducer,
  },
});
