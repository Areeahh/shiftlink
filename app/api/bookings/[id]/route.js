import { connectDB } from '@/lib/db';
import Booking from '@/models/Booking';
import Payment from '@/models/Payment';
import User from '@/models/User';
import { getCurrentUser } from '@/lib/auth';
import { fail, isId, ok, same } from '@/lib/api';
import { hasStarted } from '@/lib/dates';
import { PAYMENT_METHODS } from '@/lib/tags';
import { fillSlot, hasOverlap, notify, releaseSlot } from '@/lib/slots';

export const dynamic = 'force-dynamic';

const result = (booking) => ok({ booking: { id: String(booking._id), status: booking.status } });

// PATCH /api/bookings/:id   { action, ... }
//   worker   : "withdraw"
//   business : "accept" | "reject"                 (answer an application)
//              "complete" { wasOnTime }  | "no_show"   (after the shift starts)
//              "mark_paid" { method, reference }   (after the shift is completed)
export async function PATCH(req, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user) return fail('Please log in first.', 401);
    if (!isId(params.id)) return fail('Booking not found.', 404);
    await connectDB();

    const body = await req.json();
    const { action } = body;
    const booking = await Booking.findById(params.id).populate('shift');
    if (!booking || !booking.shift) return fail('Booking not found.', 404);
    const shift = booking.shift;
    const isOwner = user.role === 'business' && same(shift.business, user._id);

    // ----- worker withdraws -----
    if (action === 'withdraw') {
      if (user.role !== 'worker' || !same(booking.worker, user._id)) return fail('Booking not found.', 404);
      if (!['applied', 'accepted'].includes(booking.status)) return fail('This booking cannot be withdrawn.', 409);
      const hadSpot = booking.status === 'accepted';
      booking.status = 'withdrawn';
      await booking.save();
      if (hadSpot) await releaseSlot(shift._id);
      await notify(shift.business, 'system', 'A worker withdrew', `${user.fullName} withdrew from "${shift.title}".`, '/business/dashboard');
      return result(booking);
    }

    // ----- business accepts or rejects -----
    if (action === 'accept' || action === 'reject') {
      if (!isOwner) return fail('Booking not found.', 404);
      if (booking.status !== 'applied') return fail('This application was already answered.', 409);

      if (action === 'accept') {
        if (shift.status === 'cancelled') return fail('This shift was cancelled.', 409);
        if (await hasOverlap(booking.worker, shift, booking._id)) {
          return fail('This worker already has a confirmed shift at that time.', 409);
        }
        const got = await fillSlot(shift._id, shift.positionsTotal);
        if (!got) return fail('All spots on this shift are already filled.', 409);
        booking.status = 'accepted';
      } else {
        booking.status = 'rejected';
      }
      await booking.save();

      await notify(
        booking.worker,
        action === 'accept' ? 'booking_accepted' : 'booking_rejected',
        action === 'accept' ? 'You are booked!' : 'Application declined',
        `"${shift.title}" — ${action === 'accept' ? 'you are confirmed.' : 'the business picked someone else.'}`,
        '/worker/dashboard'
      );
      return result(booking);
    }

    // ----- business marks the work as done, or the worker as a no-show -----
    if (action === 'complete' || action === 'no_show') {
      if (!isOwner) return fail('Booking not found.', 404);
      if (booking.status !== 'accepted') return fail('Only confirmed workers can be marked.', 409);
      if (!hasStarted(shift)) return fail('You can mark this after the shift has started.', 409);

      if (action === 'no_show') {
        booking.status = 'no_show';
        await booking.save();
        await notify(booking.worker, 'system', 'Marked as no-show', `You were marked as a no-show for "${shift.title}".`, '/worker/dashboard');
        return result(booking);
      }

      const onTime = body.wasOnTime !== false;
      booking.status = 'completed';
      booking.wasOnTime = onTime;
      booking.checkedOutAt = new Date();
      await booking.save();

      // The pay is now owed: create the payment record (once)
      try {
        await Payment.create({ booking: booking._id, amount: shift.payAmount, method: 'cash', status: 'pending' });
      } catch (e) {
        if (e?.code !== 11000) throw e;
      }

      // Update the worker's profile numbers
      const worker = await User.findById(booking.worker);
      if (worker) {
        const done = worker.worker?.totalShifts || 0;
        const rate = worker.worker?.onTimeRate ?? 100;
        worker.set('worker.totalShifts', done + 1);
        worker.set('worker.onTimeRate', Math.round(((rate * done + (onTime ? 100 : 0)) / (done + 1)) * 10) / 10);
        await worker.save();
      }

      await notify(booking.worker, 'payment', 'Shift completed', `"${shift.title}" is done. Rs ${shift.payAmount} is due to you.`, '/worker/dashboard');
      return result(booking);
    }

    // ----- business records that the worker was paid -----
    if (action === 'mark_paid') {
      if (!isOwner) return fail('Booking not found.', 404);
      if (booking.status !== 'completed') return fail('Mark the shift as completed first.', 409);
      const method = PAYMENT_METHODS.some((m) => m.id === body.method) ? body.method : 'cash';

      let payment = await Payment.findOne({ booking: booking._id });
      if (!payment) payment = new Payment({ booking: booking._id, amount: shift.payAmount });
      if (payment.status === 'paid') return fail('This payment is already marked as paid.', 409);
      payment.method = method;
      payment.reference = String(body.reference || '').trim().slice(0, 60);
      payment.status = 'paid';
      payment.paidAt = new Date();
      await payment.save();

      await notify(booking.worker, 'payment', 'You were paid', `Rs ${payment.amount} for "${shift.title}" (${method}).`, '/worker/dashboard');
      return result(booking);
    }

    return fail('Unknown action.');
  } catch (e) {
    console.error('update booking error:', e);
    return fail('Could not update the booking.', 500);
  }
}
