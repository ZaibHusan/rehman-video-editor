import { createSlice } from '@reduxjs/toolkit';

const cmsSlice = createSlice({
  name: 'cms',
  initialState: {
    siteContent: null,
    reels: [],
    viralVideos: [],
    testimonials: [],
    loading: false,
    saving: false,
    error: null,
    hasFetched: false,
  },
  reducers: {
    setCmsLoading: (state, action) => {
      state.loading = action.payload;
    },
    setCmsSaving: (state, action) => {
      state.saving = action.payload;
    },
    setCmsError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
      state.saving = false;
    },
    setCmsBundle: (state, action) => {
      const p = action.payload || {};
      if (p.siteContent) {
        const sc = structuredClone(p.siteContent);
        if (sc.brand?.name) sc.brand.name = sc.brand.name.replace(/^(?:H\.?\s+)+/i, '');
        if (sc.brand?.shortName) {
          sc.brand.shortName = sc.brand.shortName.replace(/^(?:H\.?\s+)+/i, '');
        }
        if (sc.whatsappBot?.botName) {
          sc.whatsappBot.botName = sc.whatsappBot.botName.replace(/^(?:H\.?\s+)+/i, '');
        }
        state.siteContent = sc;
      } else {
        state.siteContent = null;
      }
      state.reels = p.reels || [];
      state.viralVideos = p.viralVideos || [];
      state.testimonials = p.testimonials || [];
      state.hasFetched = true;
      state.loading = false;
      state.error = null;
    },
    setSiteContentDoc: (state, action) => {
      state.siteContent = action.payload;
      state.saving = false;
    },
    upsertReelItem: (state, action) => {
      const item = action.payload;
      const idx = state.reels.findIndex((r) => r._id === item._id);
      if (idx >= 0) state.reels[idx] = item;
      else state.reels.unshift(item);
      state.saving = false;
    },
    removeReelItem: (state, action) => {
      state.reels = state.reels.filter((r) => r._id !== action.payload);
    },
    upsertViralItem: (state, action) => {
      const item = action.payload;
      const idx = state.viralVideos.findIndex((v) => v._id === item._id);
      if (idx >= 0) state.viralVideos[idx] = item;
      else state.viralVideos.unshift(item);
      state.saving = false;
    },
    removeViralItem: (state, action) => {
      state.viralVideos = state.viralVideos.filter((v) => v._id !== action.payload);
    },
    upsertTestimonialItem: (state, action) => {
      const item = action.payload;
      const idx = state.testimonials.findIndex((t) => t._id === item._id);
      if (idx >= 0) state.testimonials[idx] = item;
      else state.testimonials.unshift(item);
      state.saving = false;
    },
    removeTestimonialItem: (state, action) => {
      state.testimonials = state.testimonials.filter((t) => t._id !== action.payload);
    },
  },
});

export const {
  setCmsLoading,
  setCmsSaving,
  setCmsError,
  setCmsBundle,
  setSiteContentDoc,
  upsertReelItem,
  removeReelItem,
  upsertViralItem,
  removeViralItem,
  upsertTestimonialItem,
  removeTestimonialItem,
} = cmsSlice.actions;

export default cmsSlice.reducer;
