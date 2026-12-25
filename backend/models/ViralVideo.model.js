import mongoose from 'mongoose';

const viralVideoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    clientName: { type: String, required: true, trim: true },
    niche: { type: String, default: 'Viral Reel', trim: true },
    platform: { type: String, enum: ['Instagram', 'TikTok', 'YouTube Shorts'], default: 'Instagram' },
    viewsLabel: { type: String, required: true, trim: true },
    metricNote: { type: String, default: '', trim: true },
    liveUrl: { type: String, required: true, trim: true },
    video: {
      url: { type: String, required: true },
      publicId: { type: String, default: '' },
    },
    poster: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const ViralVideo = mongoose.model('ViralVideo', viralVideoSchema);
