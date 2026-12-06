// Small helper functions used across the app

// Distance between two GPS points in kilometers (Haversine formula)
export function distanceKm(lat1, lng1, lat2, lng2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// "18:00" -> "6:00 PM"
export function formatTime(t) {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hr = h % 12 === 0 ? 12 : h % 12;
  return `${hr}:${String(m).padStart(2, '0')} ${suffix}`;
}

// Length of a shift in hours
export function shiftHours(start, end) {
  const [h1, m1] = start.split(':').map(Number);
  const [h2, m2] = end.split(':').map(Number);
  return (h2 * 60 + m2 - (h1 * 60 + m1)) / 60;
}

// 2500 -> "Rs 2,500"
export function money(n) {
  return `Rs ${Number(n).toLocaleString('en-US')}`;
}

// Turns a shift's day into a friendly label ("Today", "Tomorrow", "In 3 days" or a date)
export function dayLabel(shift) {
  const n = shift.dayOffset;
  if (typeof n === 'number') {
    if (n === 0) return 'Today';
    if (n === 1) return 'Tomorrow';
    if (n >= 2 && n <= 6) return `In ${n} days`;
  }
  return shift.date ? formatDate(shift.date) : '';
}

// A date in Pakistan time as "YYYY-MM-DD" (offset 0 = today, 1 = tomorrow ...)
export function pkDate(offsetDays = 0) {
  return new Date(Date.now() + 5 * 3600000 + offsetDays * 86400000).toISOString().slice(0, 10);
}

// How many days from today (Pakistan time) is this "YYYY-MM-DD" date?
export function dayOffsetOf(iso) {
  return Math.round((Date.parse(iso + 'T00:00:00Z') - Date.parse(pkDate(0) + 'T00:00:00Z')) / 86400000);
}

// "2026-12-05" -> "Sat, 5 Dec"
export function formatDate(iso) {
  const d = new Date(iso + 'T00:00:00Z');
  return d.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
}

// How many days from today is a "yyyy-mm-dd" date? (client only)
export function daysFromToday(iso) {
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(iso + 'T00:00:00Z').getTime();
  return Math.round((target - today) / 86400000);
}

// Initials for avatars: "Ayesha Khan" -> "AK"
export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

// Join class names, ignoring false values
export function cn(...parts) {
  return parts.filter(Boolean).join(' ');
}
