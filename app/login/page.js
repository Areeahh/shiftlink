'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Lock, Mail } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';

export default function LoginPage() {
  const router = useRouter();
  const { login, demoLogin } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('worker');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const goToDashboard = (u) =>
    router.push(u.role === 'business' ? '/business/dashboard' : '/worker/dashboard');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.includes('@') || !password) {
      setError('Enter your email and password.');
      return;
    }
    setLoading(true);
    const r = await login({ email, password, role });
    setLoading(false);
    if (!r.ok) return setError(r.error);
    goToDashboard(r.user);
  };

  // Quick demo logins so you can explore without typing
  const demo = async (r) => {
    setError('');
    setLoading(true);
    const res = await demoLogin(r);
    setLoading(false);
    if (!res.ok) return setError(res.error);
    goToDashboard(res.user);
  };

  return (
    <div className="relative mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl items-center gap-10 px-5 py-10 lg:grid-cols-2">
      <div className="pointer-events-none absolute -left-20 top-10 h-72 w-72 rounded-full bg-indigo-100/80 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7 }}
        className="relative hidden lg:block"
      >
        <span className="chip">Welcome back</span>
        <h1 className="mt-4 text-5xl font-extrabold leading-tight text-ink">
          Your next shift is <span className="font-display italic text-gradient">waiting.</span>
        </h1>
        <p className="mt-4 max-w-md text-lg text-ink-soft">
          Log in to see shifts near you, check your bookings and track your earnings.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7 }}
        className="relative"
      >
        <form method="post" onSubmit={submit} className="card mx-auto w-full max-w-md space-y-5 p-7 shadow-soft sm:p-9">
          <div>
            <h2 className="text-2xl font-extrabold text-ink">Log in</h2>
            <p className="mt-1 text-sm text-ink-soft">Choose how you want to use ShiftLink.</p>
          </div>

          {/* Role switch with sliding pill */}
          <div className="relative grid grid-cols-2 rounded-2xl bg-indigo-50 p-1.5">
            <motion.span
              className="absolute inset-y-1.5 w-[calc(50%-6px)] rounded-xl bg-white shadow-card"
              animate={{ x: role === 'worker' ? 0 : '100%' }}
              transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            />
            {['worker', 'business'].map((r) => (
              <button
                type="button"
                key={r}
                onClick={() => setRole(r)}
                className={`relative z-10 py-2.5 text-sm font-bold capitalize transition ${
                  role === r ? 'text-indigo-600' : 'text-ink-soft'
                }`}
              >
                {r === 'worker' ? 'I want work' : 'I am hiring'}
              </button>
            ))}
          </div>

          <div>
            <label className="label">Email</label>
            <div className="relative">
              <Mail size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input pl-11"
              />
            </div>
          </div>

          <div>
            <label className="label">Password</label>
            <div className="relative">
              <Lock size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input pl-11"
              />
            </div>
          </div>

          {error && <p className="text-sm font-medium text-rose-500">{error}</p>}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Please wait...' : 'Log in'} <ArrowRight size={16} />
          </button>

          <div className="relative text-center">
            <span className="relative z-10 bg-white px-3 text-xs font-semibold text-ink-faint">
              or try a demo account
            </span>
            <span className="absolute inset-x-0 top-1/2 border-t border-indigo-100" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => demo('worker')} className="btn-outline !px-3 !py-3 !text-xs">
              Demo worker
            </button>
            <button type="button" onClick={() => demo('business')} className="btn-outline !px-3 !py-3 !text-xs">
              Demo business
            </button>
          </div>

          <p className="text-center text-sm text-ink-soft">
            New here?{' '}
            <Link href="/signup" className="font-bold text-indigo-600 hover:underline">
              Create an account
            </Link>
          </p>
        </form>
      </motion.div>
    </div>
  );
}
