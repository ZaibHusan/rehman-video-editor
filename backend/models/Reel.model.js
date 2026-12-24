import mongoose from 'mongoose';

const reelSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    niche: { type: String, required: true, trim: true, index: true },
    clientHandle: { type: String, default: '@hrehman_edits', trim: true },
    captionHook: { type: String, default: '', trim: true },
    video: {
      url: { type: String, required: true },
      publicId: { type: String, default: 'seed-video' },
    },
    poster: {
      url: { type: String, default: '/media/hero-poster.jpg' },
      publicId: { type: String, default: 'seed-poster' },
    },
    featuredInHero: { type: Boolean, default: false, index: true },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Reel = mongoose.model('Reel', reelSchema);
