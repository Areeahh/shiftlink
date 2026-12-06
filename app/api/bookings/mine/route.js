import { connectDB } from '@/lib/db';
import Booking from '@/models/Booking';
import Payment from '@/models/Payment';
import Review from '@/models/Review';
import { fail, ok, requireUser, BIZ_FIELDS } from '@/lib/api';
import { serializeShift } from '@/lib/serialize';

export const dynamic = 'force-dynamic';

// GET /api/bookings/mine  ->  the logged-in worker's bookings, plus pay, ratings and strengths
export async function GET() {
  try {
    const { user, error } = await requireUser('worker');
    if (error) return error;
    await connectDB();

    const bookings = await Booking.find({ worker: user._id, status: { $ne: 'withdrawn' } })
      .sort({ createdAt: -1 })
      .limit(100)
      .populate({ path: 'shift', populate: { path: 'business', select: BIZ_FIELDS } });

    const ids = bookings.map((b) => b._id);
    const [payments, myReviews, received] = await Promise.all([
      Payment.find({ booking: { $in: ids } }),
      Review.find({ booking: { $in: ids }, reviewer: user._id }).select('booking'),
      Review.find({ reviewee: user._id })
        .sort({ createdAt: -1 })
        .limit(50)
        .populate('reviewer', 'fullName business.businessName'),
    ]);
    const payByBooking = Object.fromEntries(payments.map((p) => [String(p.booking), p]));
    const reviewed = new Set(myReviews.map((r) => String(r.booking)));

    const items = bookings
      .filter((b) => b.shift)
      .map((b) => {
        const p = payByBooking[String(b._id)];
        return {
          id: String(b._id),
          status: b.status,
          note: b.note || '',
          wasOnTime: b.wasOnTime ?? null,
          createdAt: b.createdAt,
          payment: p ? { status: p.status, method: p.method, paidAt: p.paidAt } : null,
          reviewed: reviewed.has(String(b._id)),
          shift: serializeShift(b.shift),
        };
      });

    // Money: paid = already received, owed = completed but not paid yet
    const paid = items.filter((i) => i.payment?.status === 'paid').reduce((t, i) => t + i.shift.pay, 0);
    const owed = items.filter((i) => i.status === 'completed' && i.payment?.status !== 'paid').reduce((t, i) => t + i.shift.pay, 0);

    // "Strengths mentioned by businesses": most common tags on ratings this worker received
    const tagCount = {};
    for (const r of received) for (const t of r.tags || []) tagCount[t] = (tagCount[t] || 0) + 1;
    const strengths = Object.entries(tagCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([tag, count]) => ({ tag, count }));

    return ok({
      bookings: items,
      earned: paid,
      owed,
      strengths,
      reviews: received.slice(0, 5).map((r) => ({
        rating: r.rating,
        comment: r.comment || '',
        tags: r.tags || [],
        from: r.reviewer?.business?.businessName || r.reviewer?.fullName || 'A business',
        date: r.createdAt,
      })),
    });
  } catch (e) {
    console.error('my bookings error:', e);
    return fail('Could not load your bookings.', 500);
  }
}
