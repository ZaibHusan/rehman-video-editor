import mongoose from 'mongoose';

const viralVideoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    clientName: { type: String, required: true, trim: true },
    niche: { type: String, default: 'Viral Reel', trim: true },
    platform: { type: String, enum: ['Instagram', 'TikTok', 'YouTube Shorts'], default: 'Instagram' },
    viewsLabel: { type: String, required: true, trim: true },
    metricNote: { type: String, default: 'Organic reach & high retention', trim: true },
    liveUrl: { type: String, required: true, trim: true },
    video: {
      url: { type: String, required: true },
      publicId: { type: String, default: 'seed-viral-video' },
    },
    poster: {
      url: { type: String, default: '/media/hero-poster.jpg' },
      publicId: { type: String, default: 'seed-viral-poster' },
    },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const ViralVideo = mongoose.model('ViralVideo', viralVideoSchema);
