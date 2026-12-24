import mongoose from 'mongoose';

const analyticsEventSchema = new mongoose.Schema(
  {
    eventType: {
      type: String,
      enum: ['page_view', 'button_click', 'reel_play', 'viral_click', 'plan_whatsapp', 'bot_whatsapp', 'contact_whatsapp'],
      required: true,
      index: true,
    },
    label: { type: String, default: '', trim: true, index: true },
    niche: { type: String, default: '', trim: true },
    sessionId: { type: String, default: '', trim: true, index: true },
    path: { type: String, default: '/', trim: true },
  },
  { timestamps: true }
);

analyticsEventSchema.index({ createdAt: -1 });

export const AnalyticsEvent = mongoose.model('AnalyticsEvent', analyticsEventSchema);
