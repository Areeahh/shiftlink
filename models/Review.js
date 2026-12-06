// Two-way review: business rates worker AND worker rates business, once per booking.
import mongoose from 'mongoose';

const ReviewSchema = new mongoose.Schema(
  {
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
    reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    reviewee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: String,
    tags: [String], // 'Hard worker', 'Neatly dressed', 'Great attitude'
  },
  { timestamps: true }
);

ReviewSchema.index({ booking: 1, reviewer: 1 }, { unique: true });

export default mongoose.models.Review || mongoose.model('Review', ReviewSchema);
