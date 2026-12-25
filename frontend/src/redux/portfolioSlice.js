import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  siteContent: null,
  reels: [],
  viralVideos: [],
  testimonials: [],
  selectedNiche: 'All',
  loading: false,
  error: null,
  hasFetched: false,
};

function publishedVideos(items) {
  return Array.isArray(items)
    ? items.filter((item) => item?.isActive !== false && item?.video?.url?.trim())
    : [];
}

const portfolioSlice = createSlice({
  name: 'portfolio',
  initialState,
  reducers: {
    startLoading(state) {
      state.loading = true;
      state.error = null;
    },
    setError(state, action) {
      state.error = action.payload;
      state.loading = false;
    },
    setPortfolioBundle(state, { payload }) {
      state.siteContent = payload.siteContent ?? null;
      state.reels = publishedVideos(payload.reels);
      state.viralVideos = publishedVideos(payload.viralVideos);
      state.testimonials = publishedVideos(payload.testimonials);
      if (!state.reels.some((reel) => reel.niche === state.selectedNiche)) {
        state.selectedNiche = 'All';
      }
      state.hasFetched = true;
      state.loading = false;
      state.error = null;
    },
    setSelectedNiche(state, action) {
      state.selectedNiche = action.payload;
    },
  },
});

export const { startLoading, setError, setPortfolioBundle, setSelectedNiche } = portfolioSlice.actions;
export default portfolioSlice.reducer;
