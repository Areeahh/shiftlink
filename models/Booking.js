// A worker applying for / booked on a shift. (Replaces the SQL `bookings` table)
import mongoose from 'mongoose';

const BookingSchema = new mongoose.Schema(
  {
    shift: { type: mongoose.Schema.Types.ObjectId, ref: 'Shift', required: true },
    worker: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type: String,
      enum: [
        'applied',
        'accepted',
        'rejected',
        'withdrawn',
        'cancelled',
        'checked_in',
        'completed',
        'no_show',
      ],
      default: 'applied',
    },
    note: String, // worker's message to the business
    checkedInAt: Date,
    checkedOutAt: Date,
    wasOnTime: Boolean,
  },
  { timestamps: true }
);

// One booking per worker per shift (same as the SQL `unique (shift_id, worker_id)`)
BookingSchema.index({ shift: 1, worker: 1 }, { unique: true });
BookingSchema.index({ worker: 1, status: 1 });

export default mongoose.models.Booking || mongoose.model('Booking', BookingSchema);
