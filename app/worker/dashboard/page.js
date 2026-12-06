'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BadgeCheck,
  Banknote,
  CalendarCheck,
  Clock,
  Loader2,
  MapPin,
  Search,
  Star,
  Trophy,
} from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { api } from '@/lib/client';
import RatingModal from '@/components/RatingModal';
import { BUSINESS_TAGS } from '@/lib/tags';
import { dayLabel, formatTime, initials, money } from '@/lib/utils';

const STATUS = {
  applied: { label: 'Pending', cls: 'bg-amber-50 text-amber-600' },
  accepted: { label: 'Confirmed', cls: 'bg-emerald-50 text-emerald-600' },
  rejected: { label: 'Declined', cls: 'bg-rose-50 text-rose-500' },
  cancelled: { label: 'Cancelled', cls: 'bg-slate-100 text-slate-500' },
  checked_in: { label: 'Checked in', cls: 'bg-sky-50 text-sky-600' },
  no_show: { label: 'Missed', cls: 'bg-rose-50 text-rose-500' },
  completed: { label: 'Completed', cls: 'bg-emerald-50 text-emerald-600' },
};

export default function WorkerDashboard() {
  const router = useRouter();
  const { user, ready, setAvailable } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [earned, setEarned] = useState(0);
  const [owed, setOwed] = useState(0);
  const [strengths, setStrengths] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [rateTarget, setRateTarget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [tab, setTab] = useState('upcoming');

  useEffect(() => {
    if (ready && !user) router.replace('/login');
  }, [ready, user, router]);

  const load = useCallback(async () => {
    const r = await api('/api/bookings/mine');
    if (r.ok) {
      setBookings(r.bookings);
      setEarned(r.earned);
      setOwed(r.owed || 0);
      setStrengths(r.strengths || []);
      setReviews(r.reviews || []);
      setError('');
    } else {
      setError(r.error);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (ready && user?.role === 'worker') load();
  }, [ready, user, load]);

  if (!ready || !user) return <div className="p-10 text-center text-ink-soft">Loading...</div>;

  if (user.role !== 'worker') {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center">
        <p className="text-5xl">👋</p>
        <h1 className="mt-4 text-2xl font-extrabold text-ink">This page is for workers</h1>
        <Link href="/business/dashboard" className="btn-primary mt-6">
          Go to my business dashboard
        </Link>
      </div>
    );
  }

  const available = user.isAvailableNow;
  const DONE = ['completed', 'no_show'];
  const upcoming = bookings.filter((b) => !DONE.includes(b.status));
  const history = bookings.filter((b) => DONE.includes(b.status));

  const withdraw = async (bookingId) => {
    setBusyId(bookingId);
    setError('');
    const r = await api(`/api/bookings/${bookingId}`, { method: 'PATCH', body: { action: 'withdraw' } });
    setBusyId(null);
    if (!r.ok) setError(r.error);
    load();
  };

  const stats = [
    { icon: Star, label: 'Rating', value: user.rating > 0 ? user.rating : 'New', tone: 'bg-amber-100 text-amber-600' },
    { icon: Trophy, label: 'Shifts done', value: user.totalShifts, tone: 'bg-indigo-100 text-indigo-600' },
    { icon: Clock, label: 'On-time', value: `${user.onTimeRate}%`, tone: 'bg-emerald-100 text-emerald-600' },
    { icon: Banknote, label: owed > 0 ? `Earned (+${money(owed)} due)` : 'Earned', value: money(earned), tone: 'bg-fuchsia-100 text-fuchsia-600' },
  ];

  return (
    <div className="mx-auto max-w-6xl px-5 pb-10 pt-8">
      {/* Profile header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-8"
      >
        <div className="relative">
          <div className="grid h-20 w-20 place-items-center rounded-3xl bg-gradient-to-br from-indigo-400 via-violet-400 to-pink-300 text-2xl font-extrabold text-white">
            {initials(user.name)}
          </div>
          <span className="absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full border-2 border-white bg-emerald-500 text-white">
            <BadgeCheck size={13} />
          </span>
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-ink-soft">Welcome back,</p>
          <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">{user.name}</h1>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-soft">
            <MapPin size={14} className="text-indigo-400" /> {user.area || 'Lahore'} · Worker
            {user.isStudent && user.university ? ` · ${user.university}` : ''}
          </p>
        </div>

        <button
          onClick={() => setAvailable(!available)}
          className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition ${
            available ? 'border-emerald-200 bg-emerald-50' : 'border-indigo-100 bg-white'
          }`}
        >
          <span
            className={`relative h-6 w-11 rounded-full transition ${available ? 'bg-emerald-500' : 'bg-indigo-200'}`}
          >
            <motion.span
              layout
              className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow"
              style={{ left: available ? 22 : 2 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            />
          </span>
          <span>
            <span className="block text-sm font-bold text-ink">{available ? 'Active today' : 'Not available'}</span>
            <span className="block text-xs text-ink-soft">Businesses can see this</span>
          </span>
        </button>
      </motion.div>

      {/* Stats */}
      <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.07 }}
            className="card p-5"
          >
            <span className={`grid h-11 w-11 place-items-center rounded-2xl ${s.tone}`}>
              <s.icon size={20} />
            </span>
            <p className="mt-3 text-2xl font-extrabold text-ink">{s.value}</p>
            <p className="text-sm text-ink-soft">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <div className="mt-8 flex items-center justify-between gap-3">
        <div className="relative inline-flex rounded-2xl bg-indigo-50 p-1.5">
          {[
            ['upcoming', 'My shifts'],
            ['history', 'Past shifts'],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`relative rounded-xl px-5 py-2 text-sm font-bold transition ${
                tab === id ? 'text-indigo-600' : 'text-ink-soft'
              }`}
            >
              {tab === id && (
                <motion.span
                  layoutId="worker-tab"
                  className="absolute inset-0 rounded-xl bg-white shadow-card"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                />
              )}
              <span className="relative z-10">{label}</span>
            </button>
          ))}
        </div>
        <Link href="/shifts" className="btn-primary !px-5 !py-2.5">
          <Search size={15} /> Find shifts
        </Link>
      </div>

      {error && <p className="mt-3 text-sm font-medium text-rose-500">{error}</p>}

      <div className="mt-5 space-y-4">
        {loading && (
          <div className="grid place-items-center py-10">
            <Loader2 className="animate-spin text-indigo-400" />
          </div>
        )}

        {!loading && tab === 'upcoming' &&
          (upcoming.length === 0 ? (
            <div className="card p-10 text-center">
              <CalendarCheck size={40} className="mx-auto text-indigo-300" />
              <h3 className="mt-3 text-lg font-bold text-ink">No shifts booked yet</h3>
              <p className="mt-1 text-sm text-ink-soft">Find a shift near you and book it in one tap.</p>
              <Link href="/shifts" className="btn-primary mt-5">
                Browse shifts
              </Link>
            </div>
          ) : (
            upcoming.map(({ id, shift, status }, i) => {
              const st = STATUS[status] || STATUS.applied;
              return (
                <motion.div
                  key={id}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold text-ink">{shift.title}</h3>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${st.cls}`}>{st.label}</span>
                    </div>
                    <p className="text-sm text-ink-soft">{shift.business}</p>
                    <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-soft">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock size={14} className="text-indigo-400" />
                        {dayLabel(shift)}, {formatTime(shift.start)} – {formatTime(shift.end)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin size={14} className="text-indigo-400" />
                        {shift.area}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <p className="text-xl font-extrabold text-ink">{money(shift.pay)}</p>
                    <div className="flex gap-2">
                      <Link href={`/shifts/${shift.id}`} className="rounded-full bg-indigo-50 px-4 py-2 text-xs font-bold text-indigo-600 hover:bg-indigo-100">
                        Details
                      </Link>
                      {(status === 'applied' || status === 'accepted') && (
                        <button
                          disabled={busyId === id}
                          onClick={() => withdraw(id)}
                          className="rounded-full bg-rose-50 px-4 py-2 text-xs font-bold text-rose-500 hover:bg-rose-100 disabled:opacity-60"
                        >
                          {busyId === id ? '...' : 'Cancel'}
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })
          ))}

        {!loading && tab === 'history' &&
          (history.length === 0 ? (
            <div className="card p-10 text-center">
              <Trophy size={40} className="mx-auto text-indigo-300" />
              <h3 className="mt-3 text-lg font-bold text-ink">No completed shifts yet</h3>
              <p className="mt-1 text-sm text-ink-soft">Shifts you finish will show up here with your pay.</p>
            </div>
          ) : (
            history.map(({ id, shift, status, payment, reviewed }, i) => (
              <motion.div
                key={id}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
                className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <h3 className="font-bold text-ink">{shift.title}</h3>
                  <p className="text-sm text-ink-soft">
                    {shift.business} · {dayLabel(shift)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <p className="mr-1 text-lg font-extrabold text-ink">{money(shift.pay)}</p>
                  {status === 'no_show' ? (
                    <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-500">Missed</span>
                  ) : (
                    <>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                          payment?.status === 'paid' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                        }`}
                      >
                        {payment?.status === 'paid' ? 'Paid' : 'Payment pending'}
                      </span>
                      {reviewed ? (
                        <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-600">Rated ✓</span>
                      ) : (
                        <button
                          onClick={() => setRateTarget({ bookingId: id, name: shift.business })}
                          className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-600 hover:bg-amber-100"
                        >
                          <Star size={13} fill="currentColor" /> Rate business
                        </button>
                      )}
                    </>
                  )}
                </div>
              </motion.div>
            ))
          ))}
      </div>

      {(strengths.length > 0 || reviews.length > 0) && (
        <div className="card mt-8 p-6">
          <h2 className="text-lg font-extrabold text-ink">What businesses say about you</h2>
          {strengths.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {strengths.map((t) => (
                <span key={t.tag} className="chip">
                  {t.tag} · {t.count}
                </span>
              ))}
            </div>
          )}
          <div className="mt-4 space-y-3">
            {reviews.map((r, i) => (
              <div key={i} className="rounded-2xl bg-indigo-50/60 p-4">
                <p className="flex items-center gap-1 text-sm font-bold text-ink">
                  <span className="text-amber-500">{'★'.repeat(r.rating)}</span>
                  <span className="text-indigo-100">{'★'.repeat(5 - r.rating)}</span>
                  <span className="ml-2 font-semibold text-ink-soft">{r.from}</span>
                </p>
                {r.comment && <p className="mt-1 text-sm text-ink-soft">“{r.comment}”</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      <RatingModal
        target={rateTarget}
        tags={BUSINESS_TAGS}
        onClose={() => setRateTarget(null)}
        onDone={() => {
          setRateTarget(null);
          load();
        }}
      />
    </div>
  );
}
