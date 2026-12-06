'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Banknote,
  BadgeCheck,
  CalendarCheck,
  MapPinned,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  UserRoundCheck,
  Zap,
} from 'lucide-react';
import HeroCards from '@/components/HeroCards';
import ShiftSlider from '@/components/ShiftSlider';
import Reveal from '@/components/Reveal';
import CategoryIcon from '@/components/CategoryIcon';
import { useEffect, useState } from 'react';
import { CATEGORIES } from '@/lib/data';
import { api } from '@/lib/client';

const STATS = [
  { value: '10+', label: 'Shift types' },
  { value: '1 tap', label: 'To book a shift' },
  { value: '5 km', label: 'Typical distance' },
  { value: 'Same day', label: 'Payouts' },
];

const STEPS = [
  {
    icon: UserRoundCheck,
    title: 'Create your profile',
    text: 'Sign up as a worker or a business in under a minute. Students add their university.',
  },
  {
    icon: MapPinned,
    title: 'Find shifts near you',
    text: 'Share your location and see shifts around you, sorted by distance, date and pay.',
  },
  {
    icon: CalendarCheck,
    title: 'Book your slot',
    text: 'Pick a shift that fits your day. Some shifts confirm instantly, others need approval.',
  },
  {
    icon: Banknote,
    title: 'Work and get paid',
    text: 'Finish the shift, get rated, and receive your pay in cash, JazzCash or Easypaisa.',
  },
];

const WHY = [
  {
    icon: ShieldCheck,
    title: 'Rated & verified',
    text: 'Every worker and business has a rating, so you know who you are working with.',
    tone: 'bg-emerald-100 text-emerald-600',
  },
  {
    icon: Zap,
    title: 'Instant booking',
    text: 'Businesses can turn on auto-accept to fill shifts in minutes, not days.',
    tone: 'bg-amber-100 text-amber-600',
  },
  {
    icon: MapPinned,
    title: 'Close to home',
    text: 'Find work within a few kilometers so you spend less on travel and more on earning.',
    tone: 'bg-sky-100 text-sky-600',
  },
  {
    icon: Sparkles,
    title: 'Built for students',
    text: 'Short shifts, flexible hours and no long-term commitment. Fit work around your classes.',
    tone: 'bg-fuchsia-100 text-fuchsia-600',
  },
];

export default function HomePage() {
  // Real open shifts from the database (a few of the soonest ones around Lahore)
  const [featured, setFeatured] = useState(null); // null = still loading
  useEffect(() => {
    api('/api/shifts?lat=31.5204&lng=74.3587&radius=50&sort=soon&limit=6').then((r) =>
      setFeatured(r.ok ? r.shifts : [])
    );
  }, []);

  return (
    <div className="overflow-x-clip">
      {/* ============ HERO ============ */}
      <section className="relative">
        {/* background decoration */}
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -left-24 top-0 h-80 w-80 rounded-full bg-indigo-100/80 blur-3xl" />
          <div className="absolute right-0 top-40 h-96 w-96 rounded-full bg-pink-100/70 blur-3xl" />
          <div className="absolute inset-0 bg-[radial-gradient(#c7d2fe_1px,transparent_1px)] [background-size:26px_26px] [mask-image:linear-gradient(to_bottom,black,transparent_70%)] opacity-60" />
        </div>

        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-10 lg:grid-cols-2 lg:pb-24 lg:pt-16">
          <div>
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Link
                href="/shifts"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:-translate-y-0.5"
              >
                <Sparkles size={16} /> New: shifts near you, live
                <ArrowRight size={16} />
              </Link>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="mt-6 text-[2.6rem] font-extrabold leading-[1.05] tracking-tight text-ink sm:text-6xl"
            >
              Part-time work,
              <br />
              <span className="font-display italic text-gradient animate-shimmer">reinvented:</span>
              <br />
              shifts near you
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="mt-6 max-w-lg text-lg leading-relaxed text-ink-soft"
            >
              ShiftLink matches students and job seekers with restaurants, warehouses and shops that
              need reliable help for a few hours. No long contracts. Just pick a shift and go.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.4 }}
              className="mt-8 flex flex-wrap gap-3"
            >
              <Link href="/signup" className="btn-primary">
                Sign up free
              </Link>
              <Link href="/signup?role=business" className="btn-outline">
                Hire workers
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="mt-6"
            >
              <Link
                href="/shifts"
                className="group inline-flex items-center gap-2 text-sm font-semibold text-indigo-600"
              >
                Browse shifts near me
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1.5" />
              </Link>
            </motion.div>
          </div>

          <HeroCards />
        </div>
      </section>

      {/* ============ STATS STRIP ============ */}
      <section className="mx-auto max-w-6xl px-5">
        <Reveal>
          <div className="grid grid-cols-2 gap-4 rounded-3xl border border-white bg-white p-6 shadow-card sm:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.label} className="text-center">
                <p className="text-2xl font-extrabold text-gradient sm:text-3xl">{s.value}</p>
                <p className="mt-1 text-sm text-ink-soft">{s.label}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ============ CATEGORIES ============ */}
      <section className="mx-auto mt-20 max-w-6xl px-5">
        <Reveal>
          <h2 className="section-title text-3xl sm:text-4xl">What kind of work?</h2>
          <p className="mt-2 text-ink-soft">Pick a type of shift to see what is open near you.</p>
        </Reveal>
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {CATEGORIES.map((c, i) => (
            <Reveal key={c.id} delay={i * 0.05}>
              <Link
                href={`/shifts?category=${encodeURIComponent(c.name)}`}
                className="group flex flex-col items-center gap-3 rounded-3xl border border-white bg-white p-5 text-center shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-soft"
              >
                <span
                  className={`grid h-14 w-14 place-items-center rounded-2xl ${c.tone} transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6`}
                >
                  <CategoryIcon name={c.icon} size={24} />
                </span>
                <span className="text-sm font-bold text-ink">{c.name}</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============ FEATURED SHIFTS (slider) ============ */}
      <section className="mx-auto mt-24 max-w-6xl px-5">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="section-title text-3xl sm:text-4xl">Open shifts right now</h2>
              <p className="mt-2 text-ink-soft">Swipe through a few of today&apos;s openings.</p>
            </div>
            <Link href="/shifts" className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600">
              See all shifts <ArrowRight size={16} />
            </Link>
          </div>
        </Reveal>
        <div className="mt-6">
          {featured && featured.length > 0 ? (
            <ShiftSlider shifts={featured} />
          ) : (
            <div className="card p-10 text-center">
              <p className="text-4xl">{featured ? '📭' : '⏳'}</p>
              <h3 className="mt-3 text-lg font-bold text-ink">
                {featured ? 'No open shifts right now' : 'Loading shifts...'}
              </h3>
              {featured && (
                <p className="mt-1 text-sm text-ink-soft">New shifts are posted by businesses every day. Check back soon!</p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ============ HOW IT WORKS ============ */}
      <section id="how" className="mx-auto mt-20 max-w-6xl scroll-mt-28 px-5">
        <Reveal>
          <div className="text-center">
            <span className="chip">How it works</span>
            <h2 className="section-title mt-3 text-3xl sm:text-4xl">From sign-up to payday in 4 steps</h2>
          </div>
        </Reveal>

        <div className="relative mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="pointer-events-none absolute left-[12%] right-[12%] top-9 hidden border-t-2 border-dashed border-indigo-200 lg:block" />
          {STEPS.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.1}>
              <div className="relative h-full rounded-3xl border border-white bg-white p-6 text-center shadow-card transition hover:-translate-y-1 hover:shadow-soft">
                <span className="mx-auto grid h-[4.5rem] w-[4.5rem] place-items-center rounded-3xl bg-gradient-to-br from-indigo-500 to-violet-400 text-white shadow-glow">
                  <s.icon size={28} />
                </span>
                <span className="absolute right-4 top-4 text-4xl font-extrabold text-indigo-50">0{i + 1}</span>
                <h3 className="mt-5 text-lg font-bold text-ink">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============ FOR BUSINESSES ============ */}
      <section id="businesses" className="mx-auto mt-24 max-w-6xl scroll-mt-28 px-5">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-400 p-8 text-white shadow-soft sm:p-12">
            <div className="absolute -right-10 -top-10 h-64 w-64 rounded-full bg-white/20 blur-2xl" />
            <div className="absolute -bottom-16 left-1/3 h-56 w-56 rounded-full bg-pink-200/30 blur-3xl" />
            <div className="relative grid items-center gap-8 lg:grid-cols-2">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide">
                  <Store size={14} /> For businesses
                </span>
                <h2 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
                  Short on staff? Fill a shift in minutes.
                </h2>
                <p className="mt-4 max-w-md text-white/90">
                  Post a shift with the time, pay and requirements. Nearby workers see it instantly
                  and you pick the best people by rating.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    href="/business/post-shift"
                    className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-bold uppercase tracking-wide text-indigo-600 shadow-card transition hover:-translate-y-0.5"
                  >
                    Post a shift <ArrowRight size={16} />
                  </Link>
                  <Link
                    href="/signup?role=business"
                    className="inline-flex items-center gap-2 rounded-2xl border-2 border-white/60 px-6 py-3.5 text-sm font-bold uppercase tracking-wide text-white transition hover:bg-white/15"
                  >
                    Create account
                  </Link>
                </div>
              </div>

              <ul className="grid gap-3 sm:grid-cols-2">
                {[
                  'Post in under 2 minutes',
                  'See worker ratings first',
                  'Accept or auto-accept',
                  'Rate every worker',
                ].map((t) => (
                  <li key={t} className="flex items-center gap-3 rounded-2xl bg-white/15 p-4 text-sm font-semibold backdrop-blur">
                    <BadgeCheck size={20} className="shrink-0" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ============ WHY SHIFTLINK ============ */}
      <section id="why" className="mx-auto mt-24 max-w-6xl scroll-mt-28 px-5">
        <Reveal>
          <div className="text-center">
            <span className="chip">Why ShiftLink</span>
            <h2 className="section-title mt-3 text-3xl sm:text-4xl">Made for how Pakistan works</h2>
          </div>
        </Reveal>
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {WHY.map((w, i) => (
            <Reveal key={w.title} delay={i * 0.08} x={i % 2 === 0 ? -30 : 30} y={0}>
              <div className="flex h-full gap-4 rounded-3xl border border-white bg-white p-6 shadow-card transition hover:-translate-y-1 hover:shadow-soft">
                <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl ${w.tone}`}>
                  <w.icon size={26} />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-ink">{w.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">{w.text}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============ TESTIMONIAL ============ */}
      <section className="mx-auto mt-24 max-w-3xl px-5">
        <Reveal>
          <div className="rounded-3xl border border-white bg-white p-8 text-center shadow-card">
            <div className="flex justify-center gap-1 text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={20} fill="currentColor" />
              ))}
            </div>
            <p className="mt-4 font-display text-xl italic leading-relaxed text-ink">
              “I work evening shifts between my university classes. I earn my own pocket money and
              pick only the hours that suit me.”
            </p>
            <p className="mt-4 text-sm font-semibold text-ink-soft">Ayesha K. · Student, Lahore</p>
          </div>
        </Reveal>
      </section>

      {/* ============ FINAL CTA ============ */}
      <section className="mx-auto mt-24 max-w-6xl px-5">
        <Reveal>
          <div className="rounded-[2rem] border border-indigo-100 bg-gradient-to-br from-white to-indigo-50 p-10 text-center shadow-card sm:p-14">
            <h2 className="section-title text-3xl sm:text-4xl">Ready for your first shift?</h2>
            <p className="mx-auto mt-3 max-w-lg text-ink-soft">
              Join ShiftLink today. It is free for workers and takes less than a minute.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/signup" className="btn-primary">
                <Search size={16} /> Get started
              </Link>
              <Link href="/shifts" className="btn-outline">
                Browse shifts
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
