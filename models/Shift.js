// A shift posted by a business. (Replaces SQL tables: shifts + shift_required_skills)
import mongoose from 'mongoose';

const ShiftSchema = new mongoose.Schema(
  {
    business: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: [
        'Event Server',
        'Cashier',
        'Warehouse Loader',
        'Delivery Helper',
        'Kitchen Helper',
        'Retail Assistant',
        'Cleaner',
        'Data Entry',
      ],
    },
    description: String,
    area: String,
    address: { type: String, required: true },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true }, // [lng, lat]
    },

    shiftDate: { type: Date, required: true }, // the day of the shift
    startTime: { type: String, required: true }, // "18:00"
    endTime: { type: String, required: true }, // "23:00"

    payType: { type: String, enum: ['fixed', 'hourly'], default: 'fixed' },
    payAmount: { type: Number, required: true, min: 1 }, // PKR

    positionsTotal: { type: Number, default: 1, min: 1 },
    positionsFilled: { type: Number, default: 0, min: 0 },

    dressCode: String,
    requirements: [String],
    perks: [String],
    minRating: { type: Number, default: 0 },
    minAge: { type: Number, default: 16 },
    autoAccept: { type: Boolean, default: false }, // instant booking

    status: {
      type: String,
      enum: ['draft', 'open', 'filled', 'in_progress', 'completed', 'cancelled'],
      default: 'open',
    },
  },
  { timestamps: true }
);

// Rule from the old SQL "check": end time must be after start time ("HH:mm" strings compare correctly)
ShiftSchema.pre('validate', function () {
  if (this.endTime <= this.startTime) {
    throw new Error('End time must be after start time');
  }
});

ShiftSchema.index({ location: '2dsphere' }); // makes "near me" search fast
ShiftSchema.index({ shiftDate: 1, status: 1 });

export default mongoose.models.Shift || mongoose.model('Shift', ShiftSchema);
