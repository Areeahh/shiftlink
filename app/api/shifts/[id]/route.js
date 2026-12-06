import { connectDB } from '@/lib/db';
import Shift from '@/models/Shift';
import Booking from '@/models/Booking';
import { getCurrentUser } from '@/lib/auth';
import { fail, isId, ok, requireUser, same, BIZ_FIELDS } from '@/lib/api';
import { serializeShift } from '@/lib/serialize';
import { notify } from '@/lib/slots';

export const dynamic = 'force-dynamic';

// GET /api/shifts/:id  ->  one shift (plus "my booking" if a worker is logged in)
export async function GET(_req, { params }) {
  try {
    if (!isId(params.id)) return fail('Shift not found.', 404);
    await connectDB();
    const shift = await Shift.findById(params.id).populate('business', BIZ_FIELDS);
    if (!shift) return fail('Shift not found.', 404);

    const user = await getCurrentUser();
    const extra = { isOwner: !!user && !!shift.business && same(user._id, shift.business._id) };
    if (user && user.role === 'worker') {
      const mine = await Booking.findOne({ shift: shift._id, worker: user._id });
      extra.myBooking = mine ? { id: String(mine._id), status: mine.status, note: mine.note || '' } : null;
    }
    return ok({ shift: serializeShift(shift, extra) });
  } catch (e) {
    console.error('get shift error:', e);
    return fail('Could not load the shift.', 500);
  }
}

// DELETE /api/shifts/:id  ->  the business cancels its own shift
export async function DELETE(_req, { params }) {
  try {
    const { user, error } = await requireUser('business');
    if (error) return error;
    if (!isId(params.id)) return fail('Shift not found.', 404);
    await connectDB();

    const shift = await Shift.findById(params.id);
    if (!shift || !same(shift.business, user._id)) return fail('Shift not found.', 404);
    if (shift.status === 'cancelled') return ok({ ok: true });

    shift.status = 'cancelled';
    await shift.save();

    // Everyone who applied or was accepted is told, and their booking is cancelled
    const affected = await Booking.find({ shift: shift._id, status: { $in: ['applied', 'accepted'] } });
    await Booking.updateMany({ shift: shift._id, status: { $in: ['applied', 'accepted'] } }, { status: 'cancelled' });
    await Promise.all(
      affected.map((b) =>
        notify(b.worker, 'shift_cancelled', 'A shift was cancelled', `"${shift.title}" was cancelled by the business.`, '/worker/dashboard')
      )
    );
    return ok({ ok: true });
  } catch (e) {
    console.error('cancel shift error:', e);
    return fail('Could not cancel the shift.', 500);
  }
}
