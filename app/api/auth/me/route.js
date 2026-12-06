import { NextResponse } from 'next/server';
import { getCurrentUser, publicUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

// GET: the website calls this on every page load to find out who is logged in.
export async function GET() {
  try {
    const user = await getCurrentUser();
    return NextResponse.json({ user: user ? publicUser(user) : null });
  } catch (e) {
    console.error('me error:', e);
    return NextResponse.json({ user: null });
  }
}

// PATCH: a worker switches "Active today" on or off.
export async function PATCH(req) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Please log in first.' }, { status: 401 });
    if (user.role !== 'worker') {
      return NextResponse.json({ error: 'Only workers have this setting.' }, { status: 403 });
    }
    const body = await req.json();
    if (typeof body.isAvailableNow !== 'boolean') {
      return NextResponse.json({ error: 'Nothing to update.' }, { status: 400 });
    }
    user.set('worker.isAvailableNow', body.isAvailableNow);
    await user.save();
    return NextResponse.json({ user: publicUser(user) });
  } catch (e) {
    console.error('me patch error:', e);
    return NextResponse.json({ error: 'Could not save.' }, { status: 500 });
  }
}
