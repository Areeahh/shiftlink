'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Rocket, Zap } from 'lucide-react';
import ShiftCard from '@/components/ShiftCard';
import { useAuth } from '@/components/AuthProvider';
import { AREAS, CATEGORIES } from '@/lib/data';
import { api } from '@/lib/client';
import { dayOffsetOf, pkDate, shiftHours } from '@/lib/utils';

export default function PostShiftPage() {
  const router = useRouter();
  const { user, ready } = useAuth();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const [f, setF] = useState({
    title: '',
    category: CATEGORIES[0].name,
    area: AREAS[0].name,
    address: '',
    date: pkDate(1),
    start: '10:00',
    end: '16:00',
    pay: 2000,
    positions: 2,
    dressCode: '',
    requirements: '',
    description: '',
    autoAccept: false,
  });
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));

  useEffect(() => {
    if (ready && !user) router.replace('/login');
  }, [ready, user, router]);

  if (!ready || !user) return <div className="p-10 text-center text-ink-soft">Loading...</div>;

  if (user.role !== 'business') {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center">
        <p className="text-5xl">🏪</p>
        <h1 className="mt-4 text-2xl font-extrabold text-ink">Only businesses can post shifts</h1>
        <p className="mt-2 text-ink-soft">Log out and sign up as a business to post shifts.</p>
      </div>
    );
  }

  const hours = f.end > f.start ? shiftHours(f.start, f.end) : 0;

  const preview = {
    id: 'preview',
    title: f.title || 'Your shift title',
    business: user.businessName || user.name,
    category: f.category,
    area: f.area,
    date: f.date,
    dayOffset: f.date ? dayOffsetOf(f.date) : 1,
    start: f.start,
    end: f.end,
    pay: Number(f.pay) || 0,
    positions: Number(f.positions) || 1,
    filled: 0,
    rating: user.rating || 0,
    autoAccept: f.autoAccept,
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!f.title.trim()) return setError('Give your shift a title.');
    if (f.end <= f.start) return setError('End time must be after the start time.');
    if (Number(f.pay) <= 0) return setError('Pay must be more than 0.');

    setBusy(true);
    const r = await api('/api/shifts', {
      method: 'POST',
      body: {
        title: f.title,
        category: f.category,
        area: f.area,
        address: f.address,
        date: f.date,
        start: f.start,
        end: f.end,
        pay: Number(f.pay),
        positions: Number(f.positions),
        dressCode: f.dressCode,
        requirements: f.requirements.split('\n'),
        description: f.description,
        autoAccept: f.autoAccept,
      },
    });
    setBusy(false);
    if (!r.ok) return setError(r.error);
    router.push('/business/dashboard');
  };

  return (
    <div className="mx-auto max-w-6xl px-5 pb-10 pt-8">
      <h1 className="section-title text-3xl sm:text-4xl">Post a new shift</h1>
      <p className="mt-2 text-ink-soft">Fill in the details. Workers nearby will see it right away.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <motion.form
          method="post"
          onSubmit={submit}
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          className="card space-y-5 p-6 sm:p-8"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label">Shift title</label>
              <input className="input" value={f.title} onChange={(e) => set('title', e.target.value)} placeholder="Wedding Event Server" maxLength={100} />
            </div>
            <div>
              <label className="label">Work type</label>
              <select className="input" value={f.category} onChange={(e) => set('category', e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Area</label>
              <select className="input" value={f.area} onChange={(e) => set('area', e.target.value)}>
                {AREAS.map((a) => (
                  <option key={a.name}>{a.name}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="label">Full address</label>
              <input className="input" value={f.address} onChange={(e) => set('address', e.target.value)} placeholder="Shop 4, Main Market" maxLength={200} />
            </div>
            <div>
              <label className="label">Date</label>
              <input type="date" className="input" value={f.date} min={pkDate(0)} max={pkDate(60)} onChange={(e) => set('date', e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Start</label>
                <input type="time" className="input" value={f.start} onChange={(e) => set('start', e.target.value)} />
              </div>
              <div>
                <label className="label">End</label>
                <input type="time" className="input" value={f.end} onChange={(e) => set('end', e.target.value)} />
              </div>
            </div>
            <div>
              <label className="label">Pay per shift (Rs)</label>
              <input type="number" min={1} className="input" value={f.pay} onChange={(e) => set('pay', e.target.value)} />
              {hours > 0 && (
                <p className="mt-1 text-xs text-ink-faint">
                  {hours} hours · about Rs {Math.round(Number(f.pay) / hours) || 0} per hour
                </p>
              )}
            </div>
            <div>
              <label className="label">Workers needed</label>
              <input type="number" min={1} max={100} className="input" value={f.positions} onChange={(e) => set('positions', e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Dress code</label>
              <input className="input" value={f.dressCode} onChange={(e) => set('dressCode', e.target.value)} placeholder="Black trousers, white shirt" maxLength={120} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Requirements (one per line)</label>
              <textarea rows={3} className="input resize-none" value={f.requirements} onChange={(e) => set('requirements', e.target.value)} placeholder={'Neat & well-groomed\nAble to stand for long hours'} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Description</label>
              <textarea rows={3} className="input resize-none" value={f.description} onChange={(e) => set('description', e.target.value)} placeholder="Tell workers what the job involves..." maxLength={1000} />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded-2xl bg-emerald-50 p-4">
            <input
              type="checkbox"
              checked={f.autoAccept}
              onChange={(e) => set('autoAccept', e.target.checked)}
              className="h-5 w-5 accent-emerald-500"
            />
            <span>
              <span className="flex items-center gap-1.5 text-sm font-bold text-ink">
                <Zap size={15} className="text-emerald-500" fill="currentColor" /> Instant booking
              </span>
              <span className="text-xs text-ink-soft">Workers are confirmed automatically until all spots are filled.</span>
            </span>
          </label>

          {error && <p className="text-sm font-medium text-rose-500">{error}</p>}

          <button type="submit" disabled={busy} className="btn-primary w-full">
            <Rocket size={16} /> {busy ? 'Publishing...' : 'Publish shift'}
          </button>
        </motion.form>

        {/* Live preview */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:sticky lg:top-28 lg:self-start"
        >
          <p className="mb-3 text-sm font-bold uppercase tracking-wide text-ink-faint">Live preview</p>
          <ShiftCard shift={preview} preview />
          <p className="mt-3 text-center text-xs text-ink-faint">This is how workers will see your shift.</p>
        </motion.div>
      </div>
    </div>
  );
}
