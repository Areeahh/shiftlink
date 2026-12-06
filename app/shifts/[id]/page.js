'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  BadgeCheck,
  Banknote,
  CalendarDays,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Shirt,
  Star,
  Users,
  Zap,
} from 'lucide-react';
import CategoryIcon from '@/components/CategoryIcon';
import { useAuth } from '@/components/AuthProvider';
import { getCategory } from '@/lib/data';
import { api } from '@/lib/client';
import { dayLabel, formatTime, money, shiftHours } from '@/lib/utils';

export default function ShiftDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, ready } = useAuth();

  const [shift, setShift] = useState(null);
  const [state, setState] = useState('loading'); // loading | ok | missing | error
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // (re)load the shift. Runs again after login finishes, so "my booking" is up to date.
  const load = async () => {
    const r = await api(`/api/shifts/${id}`);
    if (r.ok) {
      setShift(r.shift);
      setState('ok');
    } else {
      setState(r.status === 404 ? 'missing' : 'error');
    }
  };
  useEffect(() => {
    if (ready) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, ready, user?.id]);

  if (state === 'loading') {
    return (
      <div className="grid place-items-center px-5 py-32 text-ink-soft">
        <Loader2 className="animate-spin text-indigo-400" />
      </div>
    );
  }

  if (state !== 'ok') {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center">
        <p className="text-5xl">🤷</p>
        <h1 className="mt-4 text-2xl font-extrabold text-ink">
          {state === 'missing' ? 'Shift not found' : 'Could not load this shift'}
        </h1>
        <Link href="/shifts" className="btn-primary mt-6">
          Back to shifts
        </Link>
      </div>
    );
  }

  const cat = getCategory(shift.category);
  const left = shift.positions - shift.filled;
  const hours = shiftHours(shift.start, shift.end);
  const mine = shift.myBooking; // null, or { status }
  const isOpen = shift.status === 'open';

  const book = async () => {
    if (!user) {
      router.push('/login');
      return;
    }
    setBusy(true);
    setError('');
    const r = await api('/api/bookings', { method: 'POST', body: { shiftId: shift.id, note } });
    setBusy(false);
    if (!r.ok) {
      setError(r.error);
      load(); // the shift may have just filled up
      return;
    }
    load();
  };

  const withdraw = async () => {
    if (!mine) return;
    setBusy(true);
    setError('');
    const r = await api(`/api/bookings/${mine.id}`, { method: 'PATCH', body: { action: 'withdraw' } });
    setBusy(false);
    if (!r.ok) return setError(r.error);
    load();
  };

  const status = mine?.status;
  const active = status === 'applied' || status === 'accepted';

  return (
    <div className="mx-auto max-w-5xl px-5 pb-10 pt-8">
      <Link
        href="/shifts"
        className="inline-flex items-center gap-2 text-sm font-semibold text-ink-soft transition hover:text-indigo-600"
      >
        <ArrowLeft size={16} /> Back to shifts
      </Link>

      <div className="mt-5 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        {/* LEFT: details */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="space-y-5"
        >
          <div className="card p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <span className={`grid h-16 w-16 shrink-0 place-items-center rounded-3xl ${cat.tone}`}>
                <CategoryIcon name={cat.icon} size={28} />
              </span>
              <div>
                <span className="chip">{shift.category}</span>
                <h1 className="mt-2 text-2xl font-extrabold text-ink sm:text-3xl">{shift.title}</h1>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-ink-soft">
                  {shift.business}
                  <span className="inline-flex items-center gap-1 text-amber-500">
                    <Star size={14} fill="currentColor" />
                    <b className="text-ink-soft">{shift.rating > 0 ? shift.rating : 'New'}</b>
                    {shift.reviews ? (
                      <span className="text-xs text-ink-faint">({shift.reviews} reviews)</span>
                    ) : null}
                  </span>
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                [CalendarDays, 'Day', dayLabel(shift)],
                [Clock, 'Time', `${formatTime(shift.start)} – ${formatTime(shift.end)} (${hours} hrs)`],
                [MapPin, 'Location', `${shift.address || shift.area}`],
                [Users, 'Spots', `${left} of ${shift.positions} left`],
              ].map(([Icon, label, value]) => (
                <div key={label} className="flex items-center gap-3 rounded-2xl bg-indigo-50/60 p-4">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-indigo-500 shadow-card">
                    <Icon size={18} />
                  </span>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wide text-ink-faint">{label}</p>
                    <p className="text-sm font-semibold text-ink">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-6 sm:p-8">
            <h2 className="text-lg font-bold text-ink">About this shift</h2>
            <p className="mt-2 leading-relaxed text-ink-soft">{shift.description || 'No description provided.'}</p>

            {shift.requirements.length > 0 && (
              <>
                <h3 className="mt-6 text-sm font-bold uppercase tracking-wide text-ink-faint">Requirements</h3>
                <ul className="mt-3 space-y-2">
                  {shift.requirements.map((r) => (
                    <li key={r} className="flex items-center gap-2.5 text-sm text-ink">
                      <BadgeCheck size={18} className="shrink-0 text-emerald-500" />
                      {r}
                    </li>
                  ))}
                </ul>
              </>
            )}

            {shift.dressCode && (
              <div className="mt-6 flex items-start gap-3 rounded-2xl bg-fuchsia-50 p-4">
                <Shirt size={20} className="mt-0.5 shrink-0 text-fuchsia-500" />
                <div>
                  <p className="text-sm font-bold text-ink">Dress code</p>
                  <p className="text-sm text-ink-soft">{shift.dressCode}</p>
                </div>
              </div>
            )}

            {shift.perks.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {shift.perks.map((p) => (
                  <span key={p} className="chip">
                    {p}
                  </span>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* RIGHT: booking box */}
        <motion.aside
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="lg:sticky lg:top-28 lg:self-start"
        >
          <div className="card p-6">
            <p className="text-xs font-bold uppercase tracking-wide text-ink-faint">Pay for this shift</p>
            <p className="mt-1 text-4xl font-extrabold text-gradient">{money(shift.pay)}</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-soft">
              <Banknote size={15} /> about {money(Math.round(shift.pay / hours))} per hour
            </p>

            {shift.autoAccept && (
              <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-600">
                <Zap size={13} fill="currentColor" /> Instant booking: confirmed right away
              </p>
            )}

            <div className="mt-5">
              <AnimatePresence mode="wait">
                {active ? (
                  <motion.div
                    key="done"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="rounded-2xl bg-emerald-50 p-5 text-center"
                  >
                    <CheckCircle2 size={36} className="mx-auto text-emerald-500" />
                    <p className="mt-2 font-bold text-ink">
                      {status === 'accepted' ? 'You are booked!' : 'Application sent!'}
                    </p>
                    <p className="mt-1 text-sm text-ink-soft">
                      {status === 'accepted'
                        ? 'See you at the shift. Check your dashboard for details.'
                        : 'The business will review your profile and reply soon.'}
                    </p>
                    <Link href="/worker/dashboard" className="btn-outline mt-4 w-full">
                      My dashboard
                    </Link>
                    <button
                      onClick={withdraw}
                      disabled={busy}
                      className="mt-3 text-xs font-bold text-rose-500 hover:underline disabled:opacity-60"
                    >
                      {busy ? 'Please wait...' : status === 'accepted' ? 'Cancel my booking' : 'Withdraw my application'}
                    </button>
                  </motion.div>
                ) : status === 'rejected' ? (
                  <div key="rej" className="rounded-2xl bg-rose-50 p-4 text-center text-sm font-semibold text-rose-500">
                    The business declined your application for this shift.
                  </div>
                ) : shift.isOwner ? (
                  <div key="own" className="rounded-2xl bg-indigo-50 p-4 text-center text-sm font-semibold text-indigo-600">
                    This is your shift.
                    <Link href="/business/dashboard" className="btn-outline mt-3 w-full">
                      Manage applicants
                    </Link>
                  </div>
                ) : !isOpen || left <= 0 ? (
                  <div key="full" className="rounded-2xl bg-indigo-50 p-4 text-center text-sm font-semibold text-ink-soft">
                    {shift.status === 'cancelled' ? 'This shift was cancelled' : 'This shift is full'}
                  </div>
                ) : user?.role === 'business' ? (
                  <div key="biz" className="rounded-2xl bg-amber-50 p-4 text-center text-sm font-semibold text-amber-700">
                    You are logged in as a business. Log in as a worker to book shifts.
                  </div>
                ) : (
                  <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                    {!shift.autoAccept && user && (
                      <div>
                        <label className="label">Message to business (optional)</label>
                        <textarea
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          rows={3}
                          maxLength={300}
                          placeholder="Hi! I have worked as a server before..."
                          className="input resize-none"
                        />
                      </div>
                    )}
                    <button onClick={book} disabled={busy} className="btn-primary w-full">
                      {busy
                        ? 'Please wait...'
                        : user
                        ? shift.autoAccept
                          ? 'Book instantly'
                          : 'Apply for shift'
                        : 'Log in to book'}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
              {error && <p className="mt-3 text-center text-sm font-medium text-rose-500">{error}</p>}
            </div>

            <p className="mt-4 text-center text-xs text-ink-faint">Paid in cash, JazzCash or Easypaisa after the shift</p>
          </div>
        </motion.aside>
      </div>
    </div>
  );
}
