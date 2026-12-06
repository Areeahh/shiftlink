'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  ChevronDown,
  ClipboardList,
  GraduationCap,
  Loader2,
  Plus,
  Star,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { api } from '@/lib/client';
import RatingModal from '@/components/RatingModal';
import { PAYMENT_METHODS, WORKER_TAGS } from '@/lib/tags';
import { dayLabel, formatTime, initials, money } from '@/lib/utils';

export default function BusinessDashboard() {
  const router = useRouter();
  const { user, ready } = useAuth();
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openId, setOpenId] = useState(null);
  const [applicants, setApplicants] = useState({}); // shiftId -> list
  const [busyId, setBusyId] = useState(null);
  const [rateTarget, setRateTarget] = useState(null);
  const [payMethod, setPayMethod] = useState({}); // bookingId -> method

  useEffect(() => {
    if (ready && !user) router.replace('/login');
  }, [ready, user, router]);

  const loadShifts = useCallback(async () => {
    const r = await api('/api/shifts/mine');
    if (r.ok) {
      setShifts(r.shifts);
      setError('');
    } else {
      setError(r.error);
    }
    setLoading(false);
  }, []);

  const loadApplicants = useCallback(async (shiftId) => {
    const r = await api(`/api/shifts/${shiftId}/applicants`);
    if (r.ok) setApplicants((a) => ({ ...a, [shiftId]: r.applicants }));
    else setError(r.error);
  }, []);

  useEffect(() => {
    if (ready && user?.role === 'business') loadShifts();
  }, [ready, user, loadShifts]);

  if (!ready || !user) return <div className="p-10 text-center text-ink-soft">Loading...</div>;

  if (user.role !== 'business') {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center">
        <p className="text-5xl">🏪</p>
        <h1 className="mt-4 text-2xl font-extrabold text-ink">This page is for businesses</h1>
        <Link href="/worker/dashboard" className="btn-primary mt-6">
          Go to my worker dashboard
        </Link>
      </div>
    );
  }

  const toggle = (shiftId) => {
    if (openId === shiftId) return setOpenId(null);
    setOpenId(shiftId);
    loadApplicants(shiftId);
  };

  const decide = async (shiftId, bookingId, action, extra = {}) => {
    setBusyId(bookingId);
    setError('');
    const r = await api(`/api/bookings/${bookingId}`, { method: 'PATCH', body: { action, ...extra } });
    setBusyId(null);
    if (!r.ok) setError(r.error);
    await Promise.all([loadApplicants(shiftId), loadShifts()]);
  };

  const cancelShift = async (shiftId) => {
    if (!window.confirm('Cancel this shift? Everyone who applied will be told.')) return;
    setError('');
    const r = await api(`/api/shifts/${shiftId}`, { method: 'DELETE' });
    if (!r.ok) return setError(r.error);
    if (openId === shiftId) setOpenId(null);
    loadShifts();
  };

  const totalApplicants = shifts.reduce((t, s) => t + (s.applicants || 0), 0);
  const totalBooked = shifts.reduce((t, s) => t + s.filled, 0);
  const stats = [
    { icon: ClipboardList, label: 'Shifts posted', value: shifts.length, tone: 'bg-indigo-100 text-indigo-600' },
    { icon: Users, label: 'Applicants', value: totalApplicants, tone: 'bg-fuchsia-100 text-fuchsia-600' },
    { icon: UserCheck, label: 'Workers booked', value: totalBooked, tone: 'bg-emerald-100 text-emerald-600' },
    { icon: Star, label: 'Your rating', value: user.rating > 0 ? user.rating : 'New', tone: 'bg-amber-100 text-amber-600' },
  ];

  return (
    <div className="mx-auto max-w-6xl px-5 pb-10 pt-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8"
      >
        <div className="flex items-center gap-4">
          <div className="grid h-16 w-16 place-items-center rounded-3xl bg-gradient-to-br from-fuchsia-400 via-violet-400 to-indigo-400 text-xl font-extrabold text-white">
            {initials(user.businessName || user.name)}
          </div>
          <div>
            <p className="text-sm font-semibold text-ink-soft">Business dashboard</p>
            <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">{user.businessName || user.name}</h1>
          </div>
        </div>
        <Link href="/business/post-shift" className="btn-primary">
          <Plus size={16} /> Post a new shift
        </Link>
      </motion.div>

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

      <h2 className="mt-10 text-xl font-extrabold text-ink">Your posted shifts</h2>
      {error && <p className="mt-3 text-sm font-medium text-rose-500">{error}</p>}

      <div className="mt-4 space-y-4">
        {loading && (
          <div className="grid place-items-center py-10">
            <Loader2 className="animate-spin text-indigo-400" />
          </div>
        )}

        {!loading && shifts.length === 0 && (
          <div className="card p-10 text-center">
            <ClipboardList size={40} className="mx-auto text-indigo-300" />
            <h3 className="mt-3 text-lg font-bold text-ink">No shifts posted yet</h3>
            <p className="mt-1 text-sm text-ink-soft">Post your first shift and workers nearby will see it right away.</p>
            <Link href="/business/post-shift" className="btn-primary mt-5">
              Post a shift
            </Link>
          </div>
        )}

        {shifts.map((shift) => {
          const open = openId === shift.id;
          const list = applicants[shift.id];
          return (
            <motion.div key={shift.id} layout className="card overflow-hidden">
              <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold text-ink">{shift.title}</h3>
                    {shift.status === 'filled' && (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-600">Full</span>
                    )}
                    {shift.pending > 0 && (
                      <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-600">
                        {shift.pending} waiting for you
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-ink-soft">
                    {dayLabel(shift)} · {formatTime(shift.start)} – {formatTime(shift.end)} · {shift.area}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-ink">
                    {money(shift.pay)} · {shift.filled}/{shift.positions} filled
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => toggle(shift.id)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-4 py-2 text-xs font-bold text-indigo-600 hover:bg-indigo-100"
                  >
                    <Users size={14} /> Applicants ({shift.applicants})
                    <ChevronDown size={14} className={`transition ${open ? 'rotate-180' : ''}`} />
                  </button>
                  <button
                    onClick={() => cancelShift(shift.id)}
                    className="rounded-full bg-rose-50 px-4 py-2 text-xs font-bold text-rose-500 hover:bg-rose-100"
                  >
                    Cancel shift
                  </button>
                </div>
              </div>

              <AnimatePresence initial={false}>
                {open && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden border-t border-indigo-50 bg-indigo-50/40"
                  >
                    <div className="space-y-3 p-4 sm:p-5">
                      {!list && (
                        <div className="grid place-items-center py-4">
                          <Loader2 className="animate-spin text-indigo-400" size={20} />
                        </div>
                      )}
                      {list && list.length === 0 && (
                        <p className="py-3 text-center text-sm text-ink-soft">No applicants yet. Workers nearby can see your shift.</p>
                      )}
                      {list?.map((a) => (
                        <div key={a.bookingId} className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-card sm:flex-row sm:items-center">
                          <div className="flex flex-1 items-center gap-3">
                            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-indigo-300 to-pink-300 font-bold text-white">
                              {initials(a.worker.name)}
                            </span>
                            <div className="min-w-0">
                              <p className="font-bold text-ink">{a.worker.name}</p>
                              <p className="flex flex-wrap items-center gap-x-3 text-xs text-ink-soft">
                                <span className="inline-flex items-center gap-1 text-amber-500">
                                  <Star size={12} fill="currentColor" /> {a.worker.rating > 0 ? a.worker.rating : 'New'}
                                </span>
                                <span>{a.worker.shifts} shifts</span>
                                <span>{a.worker.onTime}% on-time</span>
                                {a.worker.student && (
                                  <span className="inline-flex items-center gap-1">
                                    <GraduationCap size={12} /> {a.worker.university || 'Student'}
                                  </span>
                                )}
                              </p>
                              {a.note && <p className="mt-1 text-xs italic text-ink-soft">“{a.note}”</p>}
                            </div>
                          </div>
                          {a.status === 'applied' && (
                            <div className="flex gap-2">
                              <button
                                disabled={busyId === a.bookingId}
                                onClick={() => decide(shift.id, a.bookingId, 'accept')}
                                className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600 disabled:opacity-60"
                              >
                                <Check size={14} /> Accept
                              </button>
                              <button
                                disabled={busyId === a.bookingId}
                                onClick={() => decide(shift.id, a.bookingId, 'reject')}
                                className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-4 py-2 text-xs font-bold text-rose-500 hover:bg-rose-100 disabled:opacity-60"
                              >
                                <X size={14} /> Decline
                              </button>
                            </div>
                          )}

                          {a.status === 'rejected' && (
                            <span className="rounded-full bg-rose-50 px-4 py-2 text-xs font-bold text-rose-500">Declined</span>
                          )}

                          {a.status === 'accepted' && !shift.started && (
                            <span className="rounded-full bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-600">Accepted</span>
                          )}

                          {a.status === 'accepted' && shift.started && (
                            <div className="flex flex-wrap gap-2">
                              <button
                                disabled={busyId === a.bookingId}
                                onClick={() => decide(shift.id, a.bookingId, 'complete', { wasOnTime: true })}
                                className="rounded-full bg-emerald-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-600 disabled:opacity-60"
                              >
                                Done · on time
                              </button>
                              <button
                                disabled={busyId === a.bookingId}
                                onClick={() => decide(shift.id, a.bookingId, 'complete', { wasOnTime: false })}
                                className="rounded-full bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-600 hover:bg-amber-100 disabled:opacity-60"
                              >
                                Done · late
                              </button>
                              <button
                                disabled={busyId === a.bookingId}
                                onClick={() => decide(shift.id, a.bookingId, 'no_show')}
                                className="rounded-full bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-500 hover:bg-rose-100 disabled:opacity-60"
                              >
                                No-show
                              </button>
                            </div>
                          )}

                          {a.status === 'no_show' && (
                            <span className="rounded-full bg-rose-50 px-4 py-2 text-xs font-bold text-rose-500">No-show</span>
                          )}

                          {a.status === 'completed' && (
                            <div className="flex flex-wrap items-center gap-2">
                              {a.payment?.status === 'paid' ? (
                                <span className="rounded-full bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-600">
                                  Paid · {PAYMENT_METHODS.find((m) => m.id === a.payment.method)?.label || 'Cash'}
                                </span>
                              ) : (
                                <>
                                  <select
                                    aria-label="Payment method"
                                    value={payMethod[a.bookingId] || 'cash'}
                                    onChange={(e) => setPayMethod((m) => ({ ...m, [a.bookingId]: e.target.value }))}
                                    className="rounded-full border border-indigo-100 bg-white px-3 py-2 text-xs font-bold text-ink"
                                  >
                                    {PAYMENT_METHODS.map((m) => (
                                      <option key={m.id} value={m.id}>{m.label}</option>
                                    ))}
                                  </select>
                                  <button
                                    disabled={busyId === a.bookingId}
                                    onClick={() => decide(shift.id, a.bookingId, 'mark_paid', { method: payMethod[a.bookingId] || 'cash' })}
                                    className="rounded-full bg-emerald-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-600 disabled:opacity-60"
                                  >
                                    Mark paid {money(shift.pay)}
                                  </button>
                                </>
                              )}
                              {a.reviewed ? (
                                <span className="rounded-full bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-600">Rated ✓</span>
                              ) : (
                                <button
                                  onClick={() => setRateTarget({ bookingId: a.bookingId, name: a.worker.name, shiftId: shift.id })}
                                  className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-600 hover:bg-amber-100"
                                >
                                  <Star size={13} fill="currentColor" /> Rate worker
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      <RatingModal
        target={rateTarget}
        tags={WORKER_TAGS}
        onClose={() => setRateTarget(null)}
        onDone={() => {
          const id = rateTarget.shiftId;
          setRateTarget(null);
          loadApplicants(id);
        }}
      />
    </div>
  );
}
