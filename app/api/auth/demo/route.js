// One-click demo accounts so you (and your teacher) can explore without typing.
// Turn this off before a real launch by adding  ALLOW_DEMO_LOGIN=false  to .env.local
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import { attachCookie, publicUser } from '@/lib/auth';
import { AREAS } from '@/lib/data';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    if (process.env.ALLOW_DEMO_LOGIN === 'false') {
      return NextResponse.json({ error: 'Demo accounts are turned off.' }, { status: 403 });
    }
    const { role } = await req.json();
    const isBiz = role === 'business';
    const email = isBiz ? 'demo-business@shiftlink.pk' : 'demo-worker@shiftlink.pk';

    await connectDB();
    let user = await User.findOne({ email });
    if (!user) {
      const area = AREAS.find((a) => a.name === 'Gulberg') || AREAS[0];
      user = await User.create({
        role: isBiz ? 'business' : 'worker',
        fullName: isBiz ? 'Moonlight Banquet' : 'Ayesha Khan',
        email,
        // random password: the demo account can only be entered with the demo button
        passwordHash: await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 10),
        city: area.city,
        area: area.name,
        location: { type: 'Point', coordinates: [area.lng, area.lat] },
        ...(isBiz
          ? { business: { businessName: 'Moonlight Banquet Hall', businessType: 'Banquet Hall', address: area.name } }
          : { worker: { isStudent: true, university: 'LUMS' } }),
      });
    }
    return attachCookie(NextResponse.json({ user: publicUser(user) }), user);
  } catch (e) {
    console.error('demo error:', e);
    return NextResponse.json({ error: 'Could not start the demo account.' }, { status: 500 });
  }
}
