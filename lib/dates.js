// Date helpers. ShiftLink runs on Pakistan time (UTC+5), so "today" means today in Pakistan.
// A shift's day is stored as midnight UTC of that calendar date (e.g. 2026-12-07T00:00:00Z).

const PK_OFFSET_MS = 5 * 60 * 60 * 1000;

// Today's date in Pakistan, as midnight UTC
export function todayPK() {
  const d = new Date(Date.now() + PK_OFFSET_MS);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

// Minutes since midnight right now in Pakistan
export function nowPKMinutes() {
  const d = new Date(Date.now() + PK_OFFSET_MS);
  return d.getUTCHours() * 60 + d.getUTCMinutes();
}

// "2026-12-07" -> Date (midnight UTC), or null if it is not a real date
export function parseDateInput(str) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(str || ''))) return null;
  const d = new Date(str + 'T00:00:00Z');
  return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== str ? null : d;
}

export const isoDate = (d) => d.toISOString().slice(0, 10);

// How many days from today (Pakistan) is this date? 0 = today, 1 = tomorrow
export function dayOffsetFrom(date) {
  return Math.round((date.getTime() - todayPK().getTime()) / 86400000);
}

// "18:30" -> 1110
export function toMinutes(t) {
  const [h, m] = String(t).split(':').map(Number);
  return h * 60 + m;
}

// Has this shift already started? (A business can only mark work as done after it starts.)
export function hasStarted(shift) {
  const today = todayPK().getTime();
  const day = shift.shiftDate.getTime();
  if (day < today) return true;
  return day === today && toMinutes(shift.startTime) <= nowPKMinutes();
}

// Has this shift already finished?
export function hasEnded(shift) {
  const today = todayPK().getTime();
  const day = shift.shiftDate.getTime();
  if (day < today) return true;
  return day === today && toMinutes(shift.endTime) <= nowPKMinutes();
}
