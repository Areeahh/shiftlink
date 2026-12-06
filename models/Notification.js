import mongoose from 'mongoose';

const NotificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: [
        'booking_applied',
        'booking_accepted',
        'booking_rejected',
        'shift_reminder',
        'shift_cancelled',
        'payment',
        'review',
        'system',
      ],
      required: true,
    },
    title: { type: String, required: true },
    body: String,
    link: String,
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

NotificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });

export default mongoose.models.Notification || mongoose.model('Notification', NotificationSchema);
