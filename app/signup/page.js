'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Briefcase, GraduationCap, Store } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { AREAS } from '@/lib/data';

function SignupInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { register } = useAuth();

  const [role, setRole] = useState(params.get('role') === 'business' ? 'business' : 'worker');
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    area: AREAS[0].name,
    isStudent: true,
    university: '',
    businessName: '',
    businessType: 'Restaurant',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) return setError('Please enter your name.');
    if (!form.email.includes('@')) return setError('Please enter a valid email.');
    if (form.password.length < 6) return setError('Password must be at least 6 characters.');
    if (role === 'business' && !form.businessName.trim()) return setError('Please enter your business name.');

    setLoading(true);
    const r = await register({
      role,
      fullName: form.name,
      email: form.email,
      phone: form.phone,
      password: form.password,
      area: form.area,
      isStudent: form.isStudent,
      university: form.university,
      businessName: form.businessName,
      businessType: form.businessType,
    });
    setLoading(false);
    if (!r.ok) return setError(r.error);
    router.push(r.user.role === 'business' ? '/business/dashboard' : '/worker/dashboard');
  };

  return (
    <div className="relative mx-auto max-w-2xl overflow-x-clip px-5 py-10">
      <div className="pointer-events-none absolute -right-10 top-10 h-72 w-72 rounded-full bg-pink-100/80 blur-3xl" />

      <motion.form
        method="post"
        onSubmit={submit}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="card relative space-y-6 p-7 shadow-soft sm:p-10"
      >
        <div>
          <h1 className="text-3xl font-extrabold text-ink">Create your account</h1>
          <p className="mt-1 text-ink-soft">It takes less than a minute.</p>
        </div>

        {/* Role cards */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { id: 'worker', icon: GraduationCap, title: 'I want work', sub: 'Students & job seekers' },
            { id: 'business', icon: Store, title: 'I am hiring', sub: 'Restaurants, shops, warehouses' },
          ].map((r) => (
            <button
              type="button"
              key={r.id}
              onClick={() => setRole(r.id)}
              className={`relative rounded-2xl border-2 p-4 text-left transition-all ${
                role === r.id
                  ? 'border-indigo-500 bg-indigo-50 shadow-soft'
                  : 'border-indigo-100 bg-white hover:border-indigo-300'
              }`}
            >
              <span
                className={`grid h-10 w-10 place-items-center rounded-xl ${
                  role === r.id ? 'bg-indigo-500 text-white' : 'bg-indigo-50 text-indigo-500'
                }`}
              >
                <r.icon size={20} />
              </span>
              <p className="mt-3 text-sm font-bold text-ink">{r.title}</p>
              <p className="text-xs text-ink-soft">{r.sub}</p>
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Full name</label>
            <input className="input" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Ayesha Khan" />
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+92 300 1234567" />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" className="input" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="you@example.com" />
          </div>
          <div>
            <label className="label">Password</label>
            <input type="password" className="input" value={form.password} onChange={(e) => set('password', e.target.value)} placeholder="At least 6 characters" />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Your area</label>
            <select className="input" value={form.area} onChange={(e) => set('area', e.target.value)}>
              {AREAS.map((a) => (
                <option key={a.name}>{a.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Worker-only fields */}
        {role === 'worker' && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-4">
            <label className="flex cursor-pointer items-center gap-3 rounded-2xl bg-indigo-50 p-4">
              <input
                type="checkbox"
                checked={form.isStudent}
                onChange={(e) => set('isStudent', e.target.checked)}
                className="h-5 w-5 accent-indigo-500"
              />
              <span className="text-sm font-semibold text-ink">I am a student</span>
            </label>
            {form.isStudent && (
              <div>
                <label className="label">University</label>
                <input className="input" value={form.university} onChange={(e) => set('university', e.target.value)} placeholder="LUMS, FAST, UCP..." />
              </div>
            )}
          </motion.div>
        )}

        {/* Business-only fields */}
        {role === 'business' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="grid gap-4 sm:grid-cols-2"
          >
            <div>
              <label className="label">Business name</label>
              <input className="input" value={form.businessName} onChange={(e) => set('businessName', e.target.value)} placeholder="Moonlight Banquet Hall" />
            </div>
            <div>
              <label className="label">Business type</label>
              <select className="input" value={form.businessType} onChange={(e) => set('businessType', e.target.value)}>
                {['Restaurant', 'Warehouse', 'Shop', 'Banquet Hall', 'Office', 'Event', 'Other'].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
          </motion.div>
        )}

        {error && <p className="text-sm font-medium text-rose-500">{error}</p>}

        <button type="submit" disabled={loading} className="btn-primary w-full">
          <Briefcase size={16} /> {loading ? 'Creating account...' : 'Create account'} <ArrowRight size={16} />
        </button>

        <p className="text-center text-sm text-ink-soft">
          Already have an account?{' '}
          <Link href="/login" className="font-bold text-indigo-600 hover:underline">
            Log in
          </Link>
        </p>
      </motion.form>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-ink-soft">Loading...</div>}>
      <SignupInner />
    </Suspense>
  );
}
