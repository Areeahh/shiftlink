import { connectDB } from '@/lib/db';
import Shift from '@/models/Shift';
import User from '@/models/User';
import { fail, ok, requireUser, BIZ_FIELDS } from '@/lib/api';
import { serializeShift } from '@/lib/serialize';
import { hasEnded, parseDateInput, todayPK, toMinutes } from '@/lib/dates';
import { distanceKm } from '@/lib/utils';
import { AREAS, CATEGORIES } from '@/lib/data';

export const dynamic = 'force-dynamic';

const num = (v) => (v === null || v === '' || Number.isNaN(Number(v)) ? null : Number(v));
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const clean = (v, max) => String(v || '').trim().slice(0, max);

// ---------- GET /api/shifts  ->  "shifts near me" ----------
// Query: lat, lng, radius (km), category, q (search), instant=1, sort=distance|pay|soon, limit
export async function GET(req) {
  try {
    await connectDB();
    const sp = new URL(req.url).searchParams;
    const lat = num(sp.get('lat'));
    const lng = num(sp.get('lng'));
    const radius = clamp(num(sp.get('radius')) ?? 15, 1, 100);
    const category = sp.get('category');
    const q = clean(sp.get('q'), 60).toLowerCase();
    const sort = sp.get('sort') || 'distance';
    const limit = clamp(parseInt(sp.get('limit'), 10) || 60, 1, 100);

    const query = { status: 'open', shiftDate: { $gte: todayPK() } };
    if (category && category !== 'All') query.category = category;
    if (sp.get('instant') === '1') query.autoAccept = true;

    const docs = await Shift.find(query)
      .sort({ shiftDate: 1, startTime: 1 })
      .limit(500)
      .populate('business', BIZ_FIELDS);

    let list = docs
      .filter((s) => !hasEnded(s))
      .map((s) => {
        const [sLng, sLat] = s.location.coordinates;
        const distance = lat !== null && lng !== null ? distanceKm(lat, lng, sLat, sLng) : null;
        return { s, distance };
      })
      .filter((x) => x.distance === null || x.distance <= radius);

    if (q) {
      list = list.filter(({ s }) =>
        `${s.title} ${s.business?.business?.businessName || ''} ${s.area} ${s.category}`
          .toLowerCase()
          .includes(q)
      );
    }

    if (sort === 'pay') list.sort((a, b) => b.s.payAmount - a.s.payAmount);
    else if (sort === 'distance' && lat !== null) list.sort((a, b) => a.distance - b.distance);
    // sort === 'soon' (or no location) keeps the date/time order from the database

    return ok({ shifts: list.slice(0, limit).map(({ s, distance }) => serializeShift(s, { distance })) });
  } catch (e) {
    console.error('list shifts error:', e);
    return fail('Could not load shifts.', 500);
  }
}

// ---------- POST /api/shifts  ->  a business posts a new shift ----------
export async function POST(req) {
  try {
    const { user, error } = await requireUser('business');
    if (error) return error;

    const b = await req.json();
    const title = clean(b.title, 100);
    if (title.length < 3) return fail('Give your shift a title (at least 3 letters).');

    if (!CATEGORIES.some((c) => c.name === b.category)) return fail('Pick a valid work type.');
    const area = AREAS.find((a) => a.name === b.area);
    if (!area) return fail('Pick a valid area.');

    const date = parseDateInput(b.date);
    if (!date) return fail('Pick a valid date.');
    const today = todayPK();
    if (date < today) return fail('The date cannot be in the past.');
    if (date.getTime() - today.getTime() > 60 * 86400000) return fail('You can post shifts up to 60 days ahead.');

    const timeOk = (t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(String(t));
    if (!timeOk(b.start) || !timeOk(b.end)) return fail('Enter valid start and end times.');
    if (toMinutes(b.end) <= toMinutes(b.start)) return fail('End time must be after the start time.');

    const pay = Number(b.pay);
    if (!Number.isFinite(pay) || pay < 1 || pay > 1000000) return fail('Enter a valid pay amount in Rs.');
    const positions = Number(b.positions);
    if (!Number.isInteger(positions) || positions < 1 || positions > 100) return fail('Workers needed must be 1 to 100.');

    const requirements = (Array.isArray(b.requirements) ? b.requirements : [])
      .map((r) => clean(r, 100))
      .filter(Boolean)
      .slice(0, 10);

    const shift = await Shift.create({
      business: user._id,
      title,
      category: b.category,
      description: clean(b.description, 1000),
      area: area.name,
      address: clean(b.address, 200) || area.name,
      location: { type: 'Point', coordinates: [area.lng, area.lat] },
      shiftDate: date,
      startTime: b.start,
      endTime: b.end,
      payAmount: pay,
      positionsTotal: positions,
      dressCode: clean(b.dressCode, 120),
      requirements,
      perks: b.autoAccept ? ['Instant booking'] : [],
      autoAccept: !!b.autoAccept,
    });

    await User.updateOne({ _id: user._id }, { $inc: { 'business.totalShiftsPosted': 1 } });
    return ok({ shift: serializeShift(shift, { business: user.business?.businessName || user.fullName }) }, 201);
  } catch (e) {
    console.error('create shift error:', e);
    return fail('Could not post the shift. Please try again.', 500);
  }
}
