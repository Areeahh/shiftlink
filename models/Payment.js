import mongoose from 'mongoose';

const PaymentSchema = new mongoose.Schema(
  {
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true },
    amount: { type: Number, required: true },
    platformFee: { type: Number, default: 0 },
    method: { type: String, enum: ['cash', 'jazzcash', 'easypaisa', 'bank_transfer'], default: 'cash' },
    status: { type: String, enum: ['pending', 'paid', 'disputed', 'refunded'], default: 'pending' },
    reference: String, // JazzCash / Easypaisa transaction id
    paidAt: Date,
  },
  { timestamps: true }
);

export default mongoose.models.Payment || mongoose.model('Payment', PaymentSchema);
