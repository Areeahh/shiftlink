'use client';

// The floating profile-card collage on the right side of the hero
// (inspired by your reference picture, with ShiftLink colors).

import { motion } from 'framer-motion';
import { BadgeCheck, Heart, MapPin, Star } from 'lucide-react';

export default function HeroCards() {
  return (
    <div className="relative mx-auto h-[470px] w-full max-w-[520px] sm:h-[520px]">
      {/* soft color blobs behind */}
      <div className="absolute -left-4 top-10 h-56 w-56 animate-blob rounded-full bg-indigo-200/60 blur-3xl" />
      <div className="absolute -right-4 bottom-4 h-56 w-56 animate-blob rounded-full bg-pink-200/60 blur-3xl [animation-delay:-5s]" />

      {/* faded cards in the back (like the blurred list in the reference) */}
      <motion.div
        initial={{ opacity: 0, x: 60 }}
        animate={{ opacity: 0.55, x: 0 }}
        transition={{ delay: 0.5, duration: 0.8 }}
        className="absolute right-0 top-6 hidden w-44 space-y-3 sm:block"
      >
        {[
          ['Hamza R.', '4.9', '41 shifts', 'Delivery Helper'],
          ['Zain S.', '4.8', '29 shifts', 'Cashier'],
          ['Hira Z.', '4.7', '18 shifts', 'Retail Assistant'],
        ].map(([n, r, s, role]) => (
          <div key={n} className="flex items-center gap-2 rounded-2xl bg-white/80 p-2.5 shadow-card blur-[1.2px]">
            <span className="h-9 w-9 rounded-full bg-gradient-to-br from-indigo-200 to-pink-200" />
            <div>
              <p className="text-xs font-bold text-ink">{n}</p>
              <p className="text-[10px] text-ink-soft">
                {r} ★ · {s}
              </p>
              <p className="text-[10px] italic text-ink-faint">{role}</p>
            </div>
          </div>
        ))}
      </motion.div>

      {/* MAIN profile card */}
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.25, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-x-0 top-4 mx-auto w-[290px] sm:inset-x-auto sm:left-8 sm:mx-0"
      >
        <div className="animate-float-slow rounded-3xl border border-white bg-white p-5 shadow-soft">
          <div className="flex items-start gap-3">
            <div className="relative">
              <div className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-indigo-400 via-violet-400 to-pink-300 text-xl font-extrabold text-white">
                AK
              </div>
              <span className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full border-2 border-white bg-emerald-500 text-white">
                <BadgeCheck size={11} />
              </span>
            </div>
            <div className="flex-1">
              <p className="text-lg font-extrabold text-ink">Ayesha K.</p>
              <p className="font-display text-sm italic text-ink-soft">Event Server</p>
              <span className="mt-1 inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-600">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> ACTIVE TODAY
              </span>
            </div>
            <div className="text-right text-[10px] text-ink-faint">
              <MapPin size={14} className="ml-auto text-indigo-400" />
              1 km
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="flex items-center justify-center gap-1 text-xl font-extrabold text-ink">
                4.8 <Star size={15} className="text-amber-400" fill="currentColor" />
              </p>
              <p className="text-[11px] text-ink-faint">Pro rating</p>
            </div>
            <div>
              <p className="text-xl font-extrabold text-ink">94</p>
              <p className="text-[11px] text-ink-faint">Shifts</p>
            </div>
            <div>
              <p className="text-xl font-extrabold text-ink">97%</p>
              <p className="text-[11px] text-ink-faint">On-time</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Certificates chip */}
      <motion.div
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.75, duration: 0.7 }}
        className="absolute left-0 top-[200px] w-[230px] sm:w-[250px]"
      >
        <div className="animate-float rounded-2xl border border-white bg-white p-3.5 shadow-card">
          <p className="flex items-center gap-2 text-xs font-semibold text-indigo-600">
            <BadgeCheck size={14} /> Food Handler Card
          </p>
          <p className="mt-1.5 flex items-center gap-2 text-xs font-semibold text-indigo-600">
            <BadgeCheck size={14} /> Customer Service Certificate
          </p>
        </div>
      </motion.div>

      {/* Supervisor strengths */}
      <motion.div
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.95, duration: 0.7 }}
        className="absolute right-0 top-[270px] w-[240px] sm:top-[250px] sm:w-[250px]"
      >
        <div className="animate-float-slow rounded-2xl border border-white bg-white p-4 shadow-soft [animation-delay:-2s]">
          <p className="text-xs font-bold text-ink">Strengths mentioned by supervisors</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {['Hard worker', 'Neatly dressed', 'Great attitude'].map((t) => (
              <span key={t} className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-600">
                {t}
              </span>
            ))}
          </div>
          <p className="mt-2.5 text-[11px] italic leading-snug text-ink-soft">
            “Ayesha was great with guests and arrived early. We would book her again.”
          </p>
        </div>
      </motion.div>

      {/* Favorited chip */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.15, duration: 0.7 }}
        className="absolute bottom-6 left-6 sm:left-10"
      >
        <div className="animate-float flex items-center gap-3 rounded-2xl border border-white bg-white px-4 py-3 shadow-card [animation-delay:-3s]">
          <Heart className="text-rose-400" fill="currentColor" size={22} />
          <span className="text-sm font-semibold text-ink">Favorited by 4 businesses</span>
        </div>
      </motion.div>
    </div>
  );
}
