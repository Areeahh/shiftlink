// Rules that the old SQL triggers handled: counting filled spots and blocking double-booking.
import Shift from '@/models/Shift';
import Booking from '@/models/Booking';
import Notification from '@/models/Notification';
import { toMinutes } from '@/lib/dates';

// Take one spot on a shift. Returns the updated shift, or null if it is full.
// The database does the check and the +1 in ONE step, so two people can never take the last spot.
export async function fillSlot(shiftId, total) {
  const updated = await Shift.findOneAndUpdate(
    { _id: shiftId, status: 'open', positionsFilled: { $lt: total } },
    { $inc: { positionsFilled: 1 } },
    { returnDocument: 'after' }
  );
  if (!updated) return null;
  if (updated.positionsFilled >= updated.positionsTotal) {
    await Shift.updateOne({ _id: shiftId, status: 'open' }, { status: 'filled' });
  }
  return updated;
}

// Give a spot back (worker withdrew). Re-opens the shift if it was full.
export async function releaseSlot(shiftId) {
  const updated = await Shift.findOneAndUpdate(
    { _id: shiftId, positionsFilled: { $gt: 0 } },
    { $inc: { positionsFilled: -1 } },
    { returnDocument: 'after' }
  );
  if (updated && updated.status === 'filled') {
    await Shift.updateOne({ _id: shiftId, status: 'filled' }, { status: 'open' });
  }
}

// Does this worker already have a confirmed shift at the same time?
export async function hasOverlap(workerId, shift, ignoreBookingId = null) {
  const mine = await Booking.find({
    worker: workerId,
    status: { $in: ['accepted', 'checked_in'] },
  }).populate('shift', 'shiftDate startTime endTime');

  const start = toMinutes(shift.startTime);
  const end = toMinutes(shift.endTime);
  return mine.some((b) => {
    if (!b.shift || (ignoreBookingId && String(b._id) === String(ignoreBookingId))) return false;
    if (b.shift.shiftDate.getTime() !== shift.shiftDate.getTime()) return false;
    return toMinutes(b.shift.startTime) < end && toMinutes(b.shift.endTime) > start;
  });
}

// Tell a user something happened. Never lets a notification problem break the main action.
export async function notify(userId, type, title, body = '', link = '') {
  try {
    await Notification.create({ user: userId, type, title, body, link });
  } catch (e) {
    console.error('notify failed:', e.message);
  }
}
