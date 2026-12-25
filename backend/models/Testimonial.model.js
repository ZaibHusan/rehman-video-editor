import mongoose from 'mongoose';

const testimonialSchema = new mongoose.Schema(
  {
    clientName: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    quote: { type: String, default: '', trim: true },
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

export const Testimonial = mongoose.model('Testimonial', testimonialSchema);
