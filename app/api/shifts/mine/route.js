import { connectDB } from '@/lib/db';
import Shift from '@/models/Shift';
import Booking from '@/models/Booking';
import { fail, ok, requireUser } from '@/lib/api';
import { serializeShift } from '@/lib/serialize';

export const dynamic = 'force-dynamic';

// GET /api/shifts/mine  ->  every shift the logged-in business posted, with applicant counts
export async function GET() {
  try {
    const { user, error } = await requireUser('business');
    if (error) return error;
    await connectDB();

    const shifts = await Shift.find({ business: user._id, status: { $ne: 'cancelled' } })
      .sort({ shiftDate: -1, startTime: -1 })
      .limit(100);

    const bookings = await Booking.find({
      shift: { $in: shifts.map((s) => s._id) },
      status: { $in: ['applied', 'accepted', 'rejected', 'completed', 'no_show'] },
    }).select('shift status');

    const counts = {};
    for (const b of bookings) {
      const k = String(b.shift);
      counts[k] = counts[k] || { applicants: 0, pending: 0 };
      counts[k].applicants += 1;
      if (b.status === 'applied') counts[k].pending += 1;
    }

    const base = {
      business: user.business?.businessName || user.fullName,
      rating: user.avgRating,
      reviews: user.ratingCount,
    };
    return ok({
      shifts: shifts.map((s) =>
        serializeShift(s, { ...base, applicants: counts[String(s._id)]?.applicants || 0, pending: counts[String(s._id)]?.pending || 0 })
      ),
    });
  } catch (e) {
    console.error('my shifts error:', e);
    return fail('Could not load your shifts.', 500);
  }
}
