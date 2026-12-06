// Fills your database with sample businesses and shifts, so the site is not empty.
// Only works on your own computer (not in production).
// Run it from PowerShell while the site is running:
//     Invoke-RestMethod -Method Post http://localhost:3000/api/seed
// Safe to run again: it replaces the old sample shifts with fresh ones (dates move forward).
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import Shift from '@/models/Shift';
import Booking from '@/models/Booking';
import { SHIFTS, AREAS } from '@/lib/data';
import { todayPK } from '@/lib/dates';

export const dynamic = 'force-dynamic';

export async function POST() {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Seeding is turned off in production.' }, { status: 403 });
  }
  try {
    await connectDB();
    const today = todayPK();
    const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

    // 1) one business user per business name in the sample data
    const businesses = new Map();
    for (const s of SHIFTS) {
      if (businesses.has(s.business)) continue;
      const area = AREAS.find((a) => a.name === s.area) || AREAS[0];
      const email = `seed-${slug(s.business)}@shiftlink.pk`;
      let u = await User.findOne({ email });
      if (!u) {
        u = await User.create({
          role: 'business',
          fullName: s.business,
          email,
          passwordHash: await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 10), // nobody can log in as these
          city: area.city,
          area: area.name,
          location: { type: 'Point', coordinates: [area.lng, area.lat] },
          avgRating: s.rating,
          ratingCount: s.reviews,
          isVerified: true,
          business: { businessName: s.business, businessType: s.businessType, address: s.address },
        });
      }
      businesses.set(s.business, u);
    }

    // 2) remove the old sample shifts (and bookings on them), then create fresh ones
    const ids = [...businesses.values()].map((u) => u._id);
    const old = await Shift.find({ business: { $in: ids } }).select('_id');
    await Booking.deleteMany({ shift: { $in: old.map((o) => o._id) } });
    await Shift.deleteMany({ business: { $in: ids } });

    for (const s of SHIFTS) {
      const area = AREAS.find((a) => a.name === s.area) || AREAS[0];
      await Shift.create({
        business: businesses.get(s.business)._id,
        title: s.title,
        category: s.category,
        description: s.description,
        area: area.name,
        address: s.address,
        location: { type: 'Point', coordinates: [area.lng, area.lat] },
        shiftDate: new Date(today.getTime() + s.dayOffset * 86400000),
        startTime: s.start,
        endTime: s.end,
        payAmount: s.pay,
        positionsTotal: s.positions,
        positionsFilled: s.filled,
        dressCode: s.dressCode,
        requirements: s.requirements,
        perks: s.perks,
        autoAccept: s.autoAccept,
      });
    }
    return NextResponse.json({ ok: true, businesses: businesses.size, shifts: SHIFTS.length });
  } catch (e) {
    console.error('seed error:', e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
