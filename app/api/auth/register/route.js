import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import { attachCookie, publicUser } from '@/lib/auth';
import { AREAS } from '@/lib/data';

export const dynamic = 'force-dynamic';

const fail = (error, status = 400) => NextResponse.json({ error }, { status });

export async function POST(req) {
  try {
    const b = await req.json();
    const role = b.role === 'business' ? 'business' : 'worker'; // nobody can sign up as admin
    const fullName = String(b.fullName || '').trim();
    const email = String(b.email || '').trim().toLowerCase();
    const password = String(b.password || '');

    if (fullName.length < 2) return fail('Please enter your name.');
    if (!/^\S+@\S+\.\S+$/.test(email)) return fail('Please enter a valid email.');
    if (password.length < 6) return fail('Password must be at least 6 characters.');
    if (role === 'business' && !String(b.businessName || '').trim()) {
      return fail('Please enter your business name.');
    }

    await connectDB();
    if (await User.findOne({ email })) {
      return fail('This email is already registered. Try logging in.', 409);
    }

    const area = AREAS.find((a) => a.name === b.area) || AREAS[0];
    const doc = {
      role,
      fullName,
      email,
      phone: String(b.phone || '').trim(),
      passwordHash: await bcrypt.hash(password, 10),
      city: area.city,
      area: area.name,
      location: { type: 'Point', coordinates: [area.lng, area.lat] }, // [longitude, latitude]
    };

    if (role === 'worker') {
      doc.worker = {
        isStudent: !!b.isStudent,
        university: b.isStudent ? String(b.university || '').trim() : '',
      };
    } else {
      doc.business = {
        businessName: String(b.businessName).trim(),
        businessType: String(b.businessType || 'Other'),
        address: area.name,
      };
    }

    const user = await User.create(doc);
    return attachCookie(NextResponse.json({ user: publicUser(user) }, { status: 201 }), user);
  } catch (e) {
    console.error('register error:', e);
    if (e?.code === 11000) return fail('This email is already registered.', 409);
    return fail('Could not create the account. Please try again.', 500);
  }
}
