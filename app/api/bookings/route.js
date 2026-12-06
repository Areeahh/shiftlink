import { connectDB } from '@/lib/db';
import Shift from '@/models/Shift';
import Booking from '@/models/Booking';
import { fail, isId, ok, requireUser } from '@/lib/api';
import { hasEnded } from '@/lib/dates';
import { fillSlot, hasOverlap, notify, releaseSlot } from '@/lib/slots';

export const dynamic = 'force-dynamic';

// POST /api/bookings  { shiftId, note }  ->  a worker applies for (or instantly books) a shift
export async function POST(req) {
  let tookSlot = null; // remembered so we can give the spot back if something fails afterwards
  try {
    const { user, error } = await requireUser('worker');
    if (error) return error;

    const { shiftId, note } = await req.json();
    if (!isId(shiftId)) return fail('Shift not found.', 404);
    await connectDB();

    const shift = await Shift.findById(shiftId);
    if (!shift) return fail('Shift not found.', 404);
    if (shift.status !== 'open' || hasEnded(shift)) return fail('This shift is no longer open.', 409);
    if (shift.positionsFilled >= shift.positionsTotal) return fail('This shift is full.', 409);
    if (shift.minRating > 0 && user.avgRating < shift.minRating) {
      return fail(`This shift needs a rating of ${shift.minRating} or more.`, 403);
    }

    const existing = await Booking.findOne({ shift: shift._id, worker: user._id });
    if (existing && ['applied', 'accepted', 'checked_in', 'completed'].includes(existing.status)) {
      return fail('You already applied for this shift.', 409);
    }
    if (existing && existing.status === 'rejected') {
      return fail('The business declined your application for this shift.', 409);
    }
    if (await hasOverlap(user._id, shift)) {
      return fail('You already have a confirmed shift at this time.', 409);
    }

    // Instant-booking shifts confirm right away (and take a spot)
    let status = 'applied';
    if (shift.autoAccept) {
      const got = await fillSlot(shift._id, shift.positionsTotal);
      if (!got) return fail('This shift just filled up.', 409);
      tookSlot = shift._id;
      status = 'accepted';
    }

    const cleanNote = String(note || '').trim().slice(0, 300);
    let booking;
    if (existing) {
      // They had withdrawn earlier: reuse the old booking
      existing.status = status;
      existing.note = cleanNote;
      booking = await existing.save();
    } else {
      booking = await Booking.create({ shift: shift._id, worker: user._id, status, note: cleanNote });
    }
    tookSlot = null; // all good, keep the spot

    await notify(
      shift.business,
      status === 'accepted' ? 'booking_accepted' : 'booking_applied',
      status === 'accepted' ? 'New booking (instant)' : 'New application',
      `${user.fullName} ${status === 'accepted' ? 'booked' : 'applied for'} "${shift.title}".`,
      '/business/dashboard'
    );

    return ok({ booking: { id: String(booking._id), status: booking.status } }, 201);
  } catch (e) {
    if (tookSlot) await releaseSlot(tookSlot).catch(() => {});
    if (e?.code === 11000) return fail('You already applied for this shift.', 409);
    console.error('book error:', e);
    return fail('Could not book the shift. Please try again.', 500);
  }
}
