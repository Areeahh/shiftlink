import { connectDB } from '@/lib/db';
import Shift from '@/models/Shift';
import Booking from '@/models/Booking';
import Payment from '@/models/Payment';
import Review from '@/models/Review';
import { fail, isId, ok, requireUser, same } from '@/lib/api';

export const dynamic = 'force-dynamic';

// GET /api/shifts/:id/applicants  ->  the people who applied (only the shift's owner can see this)
export async function GET(_req, { params }) {
  try {
    const { user, error } = await requireUser('business');
    if (error) return error;
    if (!isId(params.id)) return fail('Shift not found.', 404);
    await connectDB();

    const shift = await Shift.findById(params.id);
    if (!shift || !same(shift.business, user._id)) return fail('Shift not found.', 404);

    const bookings = await Booking.find({
      shift: shift._id,
      status: { $in: ['applied', 'accepted', 'rejected', 'completed', 'no_show'] },
    })
      .sort({ createdAt: 1 })
      .populate('worker', 'fullName avgRating ratingCount area worker');

    const ids = bookings.map((b) => b._id);
    const [payments, myReviews] = await Promise.all([
      Payment.find({ booking: { $in: ids } }),
      Review.find({ booking: { $in: ids }, reviewer: user._id }).select('booking'),
    ]);
    const payByBooking = Object.fromEntries(payments.map((p) => [String(p.booking), p]));
    const reviewed = new Set(myReviews.map((r) => String(r.booking)));

    return ok({
      applicants: bookings
        .filter((b) => b.worker)
        .map((b) => {
          const p = payByBooking[String(b._id)];
          return {
            bookingId: String(b._id),
            status: b.status,
            note: b.note || '',
            wasOnTime: b.wasOnTime ?? null,
            appliedAt: b.createdAt,
            payment: p ? { status: p.status, method: p.method } : null,
            reviewed: reviewed.has(String(b._id)),
            worker: {
              id: String(b.worker._id),
              name: b.worker.fullName,
              rating: b.worker.avgRating || 0,
              shifts: b.worker.worker?.totalShifts || 0,
              onTime: b.worker.worker?.onTimeRate ?? 100,
              student: !!b.worker.worker?.isStudent,
              university: b.worker.worker?.university || '',
              area: b.worker.area || '',
            },
          };
        }),
    });
  } catch (e) {
    console.error('applicants error:', e);
    return fail('Could not load applicants.', 500);
  }
}
