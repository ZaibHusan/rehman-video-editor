import { configureStore } from '@reduxjs/toolkit';
import portfolioReducer from './portfolioSlice.js';

export const store = configureStore({
  reducer: {
    portfolio: portfolioReducer,
  },
});
