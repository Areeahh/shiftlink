// One collection for everybody. `role` says if the user is a worker or a business.
// (Replaces the SQL tables: profiles + worker_profiles + business_profiles + skills)
import mongoose from 'mongoose';

const PointSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true }, // [longitude, latitude]  (lng FIRST!)
  },
  { _id: false }
);

const UserSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['worker', 'business', 'admin'], required: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    passwordHash: { type: String, required: true, select: false }, // never sent to the browser
    avatarUrl: String,
    city: { type: String, default: 'Lahore' },
    area: String,
    location: { type: PointSchema }, // user's base location

    avgRating: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    isVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },

    // Filled only when role === 'worker'
    worker: {
      bio: String,
      isStudent: { type: Boolean, default: false },
      university: String,
      languages: [String],
      maxTravelKm: { type: Number, default: 10 },
      isAvailableNow: { type: Boolean, default: false },
      totalShifts: { type: Number, default: 0 },
      onTimeRate: { type: Number, default: 100 },
      skills: [
        {
          name: String, // e.g. "Food Handler Card"
          documentUrl: String,
          isVerified: { type: Boolean, default: false },
        },
      ],
    },

    // Filled only when role === 'business'
    business: {
      businessName: String,
      businessType: String, // restaurant, warehouse, shop...
      description: String,
      address: String,
      contactPhone: String,
      totalShiftsPosted: { type: Number, default: 0 },
      favoriteWorkers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // "Favorited by 4 businesses"
    },
  },
  { timestamps: true }
);

UserSchema.index({ location: '2dsphere' });
UserSchema.index({ role: 1 });

export default mongoose.models.User || mongoose.model('User', UserSchema);
