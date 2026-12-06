// Visit http://localhost:3000/api/health to test your MongoDB connection.
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import Shift from '@/models/Shift';
import Booking from '@/models/Booking';
import '@/models/Review';
import '@/models/Payment';
import '@/models/Notification';

export const dynamic = 'force-dynamic'; // never run at build time

export async function GET() {
  try {
    await connectDB();
    // Create the indexes (like the 2dsphere "near me" index) if they do not exist yet
    await Promise.all([User.init(), Shift.init(), Booking.init()]);
    const [users, shifts, bookings] = await Promise.all([
      User.countDocuments(),
      Shift.countDocuments(),
      Booking.countDocuments(),
    ]);
    return NextResponse.json({ ok: true, message: 'MongoDB connected', users, shifts, bookings });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}
