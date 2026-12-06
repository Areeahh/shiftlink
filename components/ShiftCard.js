'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowUpRight, Clock, MapPin, Star, Zap } from 'lucide-react';
import CategoryIcon from './CategoryIcon';
import { getCategory } from '@/lib/data';
import { dayLabel, formatTime, money, shiftHours } from '@/lib/utils';

export default function ShiftCard({ shift, distance, preview = false }) {
  const cat = getCategory(shift.category);
  const left = shift.positions - shift.filled;
  const pct = Math.round((shift.filled / shift.positions) * 100);
  const hours = shiftHours(shift.start, shift.end);

  const body = (
    <motion.div
      whileHover={preview ? undefined : { y: -6 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className="group relative h-full overflow-hidden rounded-3xl border border-white bg-white p-5 shadow-card transition-shadow hover:shadow-soft"
    >
      {/* soft glow in the corner */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-indigo-100/70 blur-2xl transition-all duration-500 group-hover:scale-150" />

      <div className="relative flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${cat.tone}`}>
            <CategoryIcon name={cat.icon} />
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-base font-bold text-ink">{shift.title}</h3>
            <p className="flex items-center gap-1 truncate text-sm text-ink-soft">
              {shift.business}
              <span className="inline-flex items-center gap-0.5 text-amber-500">
                <Star size={12} fill="currentColor" />
                <span className="text-xs font-semibold text-ink-soft">{shift.rating > 0 ? shift.rating : 'New'}</span>
              </span>
            </p>
          </div>
        </div>
        {shift.autoAccept && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-600">
            <Zap size={11} fill="currentColor" /> Instant
          </span>
        )}
      </div>

      <div className="relative mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-ink-soft">
        <span className="inline-flex items-center gap-1.5">
          <MapPin size={15} className="text-indigo-400" />
          {shift.area}
          {typeof distance === 'number' && (
            <b className="text-indigo-600">· {distance.toFixed(1)} km</b>
          )}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Clock size={15} className="text-indigo-400" />
          {dayLabel(shift)}, {formatTime(shift.start)} – {formatTime(shift.end)}
        </span>
      </div>

      <div className="relative mt-5 flex items-end justify-between">
        <div>
          <p className="text-2xl font-extrabold text-ink">{money(shift.pay)}</p>
          <p className="text-xs text-ink-faint">
            {hours} hrs · about {money(Math.round(shift.pay / hours))}/hr
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-600 transition-all group-hover:bg-indigo-500 group-hover:text-white">
          {preview ? 'Preview' : 'View & book'} <ArrowUpRight size={14} />
        </span>
      </div>

      {/* How full is the shift */}
      <div className="relative mt-4">
        <div className="h-1.5 overflow-hidden rounded-full bg-indigo-50">
          <motion.div
            initial={{ width: 0 }}
            whileInView={{ width: `${pct}%` }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-fuchsia-400"
          />
        </div>
        <p className="mt-1.5 text-xs font-medium text-ink-soft">
          {left > 0 ? (
            <>
              <b className="text-ink">{left}</b> of {shift.positions} spots left
            </>
          ) : (
            'Shift is full'
          )}
        </p>
      </div>
    </motion.div>
  );

  if (preview) return body;
  return (
    <Link href={`/shifts/${shift.id}`} className="block h-full">
      {body}
    </Link>
  );
}
