import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import { attachCookie, publicUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const fail = (error, status = 400) => NextResponse.json({ error }, { status });

export async function POST(req) {
  try {
    const b = await req.json();
    const email = String(b.email || '').trim().toLowerCase();
    const password = String(b.password || '');
    if (!email || !password) return fail('Enter your email and password.');

    await connectDB();
    // passwordHash is hidden by default, so we ask for it here
    const user = await User.findOne({ email }).select('+passwordHash');

    // Same message for "no such email" and "wrong password" so nobody can guess emails
    const wrong = () => fail('Wrong email or password.', 401);
    if (!user || !user.isActive) return wrong();
    if (!(await bcrypt.compare(password, user.passwordHash))) return wrong();

    // The toggle on the login page must match the account type
    if (b.role && b.role !== user.role) {
      return fail(
        user.role === 'business'
          ? 'This email is a business account. Switch to "I am hiring".'
          : 'This email is a worker account. Switch to "I want work".',
        403
      );
    }

    return attachCookie(NextResponse.json({ user: publicUser(user) }), user);
  } catch (e) {
    console.error('login error:', e);
    return fail('Could not log in. Please try again.', 500);
  }
}
