// Server-side login helpers. Passwords are hashed (bcrypt) and the login is kept
// in a secure "httpOnly" cookie that JavaScript in the browser cannot read.
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { connectDB } from '@/lib/db';
import User from '@/models/User';

export const COOKIE_NAME = 'shiftlink_token';
const MAX_AGE = 60 * 60 * 24 * 7; // stay logged in for 7 days

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 16) {
    throw new Error('JWT_SECRET is missing or too short. Add a long random text to .env.local');
  }
  return s;
}

// What the browser is allowed to know about a user (never the password hash)
export function publicUser(u) {
  return {
    id: String(u._id),
    name: u.fullName,
    email: u.email,
    role: u.role,
    phone: u.phone || '',
    area: u.area || '',
    businessName: u.business?.businessName || '',
    isStudent: !!u.worker?.isStudent,
    university: u.worker?.university || '',
    rating: u.avgRating || 0,
    ratingCount: u.ratingCount || 0,
    totalShifts: u.worker?.totalShifts || 0,
    onTimeRate: u.worker?.onTimeRate ?? 100,
    isAvailableNow: !!u.worker?.isAvailableNow,
  };
}

// Put the login cookie on a response
export function attachCookie(res, user) {
  const token = jwt.sign({ uid: String(user._id), role: user.role }, secret(), { expiresIn: MAX_AGE });
  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: MAX_AGE,
  });
  return res;
}

export function clearCookie(res) {
  res.cookies.set(COOKIE_NAME, '', { httpOnly: true, path: '/', maxAge: 0 });
  return res;
}

// Who is logged in right now? Returns the user document or null.
export async function getCurrentUser() {
  const token = cookies().get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { uid } = jwt.verify(token, secret());
    await connectDB();
    const user = await User.findById(uid);
    return user && user.isActive ? user : null;
  } catch {
    return null; // expired or tampered token
  }
}
