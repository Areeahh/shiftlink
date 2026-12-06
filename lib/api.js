// Small helpers shared by all API routes.
import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';

export const fail = (error, status = 400) => NextResponse.json({ error }, { status });
export const ok = (data, status = 200) => NextResponse.json(data, { status });

// MongoDB ids are 24 hex characters
export const isId = (s) => /^[a-f\d]{24}$/i.test(String(s || ''));

export const same = (a, b) => String(a) === String(b);

// Make sure someone is logged in (and has the right role).
// Usage:  const { user, error } = await requireUser('business'); if (error) return error;
export async function requireUser(role) {
  const user = await getCurrentUser();
  if (!user) return { error: fail('Please log in first.', 401) };
  if (role && user.role !== role) {
    return { error: fail(role === 'business' ? 'Only businesses can do this.' : 'Only workers can do this.', 403) };
  }
  return { user };
}

// Fields we need from the business user when showing a shift
export const BIZ_FIELDS = 'fullName avgRating ratingCount business.businessName business.businessType';
