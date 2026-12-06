import { connectDB } from '@/lib/db';
import Booking from '@/models/Booking';
import Review from '@/models/Review';
import User from '@/models/User';
import { fail, isId, ok, requireUser, same } from '@/lib/api';
import { BUSINESS_TAGS, WORKER_TAGS } from '@/lib/tags';
import { notify } from '@/lib/slots';

export const dynamic = 'force-dynamic';

// POST /api/reviews  { bookingId, rating (1-5), comment, tags[] }
// After a shift is completed, the worker rates the business AND the business rates the worker.
export async function POST(req) {
  try {
    const { user, error } = await requireUser();
    if (error) return error;

    const b = await req.json();
    if (!isId(b.bookingId)) return fail('Booking not found.', 404);
    await connectDB();

    const booking = await Booking.findById(b.bookingId).populate('shift');
    if (!booking || !booking.shift) return fail('Booking not found.', 404);

    const isWorker = user.role === 'worker' && same(booking.worker, user._id);
    const isBusiness = user.role === 'business' && same(booking.shift.business, user._id);
    if (!isWorker && !isBusiness) return fail('Booking not found.', 404); // not part of this booking
    if (booking.status !== 'completed') return fail('You can rate after the shift is completed.', 409);

    const rating = Number(b.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return fail('Pick a rating from 1 to 5 stars.');

    const reviewee = isWorker ? booking.shift.business : booking.worker;
    const allowed = isWorker ? BUSINESS_TAGS : WORKER_TAGS;
    const tags = [...new Set(Array.isArray(b.tags) ? b.tags : [])].filter((t) => allowed.includes(t)).slice(0, 5);

    try {
      await Review.create({
        booking: booking._id,
        reviewer: user._id,
        reviewee,
        rating,
        comment: String(b.comment || '').trim().slice(0, 300),
        tags,
      });
    } catch (e) {
      if (e?.code === 11000) return fail('You already rated this shift.', 409);
      throw e;
    }

    // Recalculate the other person's average rating
    const all = await Review.find({ reviewee }).select('rating');
    const avg = all.reduce((t, r) => t + r.rating, 0) / all.length;
    await User.updateOne({ _id: reviewee }, { avgRating: Math.round(avg * 10) / 10, ratingCount: all.length });

    await notify(reviewee, 'review', 'You got a new rating', `${user.fullName} rated you ${rating} star${rating === 1 ? '' : 's'}.`, isWorker ? '/business/dashboard' : '/worker/dashboard');
    return ok({ ok: true }, 201);
  } catch (e) {
    console.error('review error:', e);
    return fail('Could not save your rating.', 500);
  }
}
