'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Crosshair, Loader2, MapPin, Search, SlidersHorizontal, Zap } from 'lucide-react';
import ShiftCard from '@/components/ShiftCard';
import CategoryIcon from '@/components/CategoryIcon';
import { AREAS, CATEGORIES, DEFAULT_CENTER } from '@/lib/data';
import { api } from '@/lib/client';

function ShiftsInner() {
  const params = useSearchParams();

  const [center, setCenter] = useState(DEFAULT_CENTER);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState('');
  const [radius, setRadius] = useState(15);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [instantOnly, setInstantOnly] = useState(false);
  const [sort, setSort] = useState('distance');
  const [showFilters, setShowFilters] = useState(false);

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Read ?category= from the URL (links from the home page)
  useEffect(() => {
    const c = params.get('category');
    if (c) setCategory(c);
  }, [params]);

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setLocError('Your browser does not support location.');
      return;
    }
    setLocating(true);
    setLocError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCenter({ lat: pos.coords.latitude, lng: pos.coords.longitude, label: 'Your location' });
        setLocating(false);
      },
      () => {
        setLocError('Could not get your location. Pick an area below instead.');
        setLocating(false);
      },
      { timeout: 8000 }
    );
  };

  // Ask the server for shifts whenever a filter changes (waits a moment while you type)
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      const qs = new URLSearchParams({
        lat: String(center.lat),
        lng: String(center.lng),
        radius: String(radius),
        sort,
      });
      if (category !== 'All') qs.set('category', category);
      if (search.trim()) qs.set('q', search.trim());
      if (instantOnly) qs.set('instant', '1');

      const r = await api(`/api/shifts?${qs}`, { signal: controller.signal });
      if (r.aborted) return;
      if (r.ok) {
        setResults(r.shifts);
        setLoadError('');
      } else {
        setLoadError(r.error);
      }
      setLoading(false);
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [center, radius, category, search, instantOnly, sort]);

  return (
    <div className="mx-auto max-w-6xl px-5 pb-10 pt-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <span className="chip">
          <MapPin size={13} /> Near {center.label}
        </span>
        <h1 className="section-title mt-3 text-3xl sm:text-4xl">Find shifts near you</h1>
        <p className="mt-2 text-ink-soft">
          {loading ? 'Searching...' : `${results.length} shift${results.length === 1 ? '' : 's'} within ${radius} km`}
        </p>
      </motion.div>

      {/* Location + search panel */}
      <div className="card mt-6 space-y-5 p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search shifts, businesses or areas..."
              className="input pl-11"
            />
          </div>
          <button onClick={useMyLocation} disabled={locating} className="btn-primary whitespace-nowrap">
            {locating ? <Loader2 size={16} className="animate-spin" /> : <Crosshair size={16} />}
            Use my location
          </button>
          <button
            onClick={() => setShowFilters((v) => !v)}
            className="btn-outline whitespace-nowrap sm:hidden"
          >
            <SlidersHorizontal size={16} /> Filters
          </button>
        </div>

        {locError && <p className="text-sm font-medium text-rose-500">{locError}</p>}

        <div className={`${showFilters ? 'block' : 'hidden'} space-y-5 sm:block`}>
          {/* Area picker */}
          <div>
            <p className="label">Or choose an area in Lahore</p>
            <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              {AREAS.map((a) => {
                const active = center.label === a.name;
                return (
                  <button
                    key={a.name}
                    onClick={() => setCenter({ lat: a.lat, lng: a.lng, label: a.name })}
                    className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                      active
                        ? 'border-indigo-500 bg-indigo-500 text-white shadow-glow'
                        : 'border-indigo-100 bg-white text-ink-soft hover:border-indigo-300'
                    }`}
                  >
                    {a.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label">
                Distance: <span className="text-indigo-600">{radius} km</span>
              </label>
              <input
                type="range"
                min={1}
                max={30}
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                className="w-full"
              />
            </div>
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <label className="label">Sort by</label>
                <select value={sort} onChange={(e) => setSort(e.target.value)} className="input">
                  <option value="distance">Nearest first</option>
                  <option value="pay">Highest pay</option>
                  <option value="soon">Starting soonest</option>
                </select>
              </div>
              <button
                onClick={() => setInstantOnly((v) => !v)}
                className={`inline-flex h-[46px] items-center gap-1.5 rounded-2xl border px-4 text-sm font-bold transition ${
                  instantOnly
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-600'
                    : 'border-indigo-100 bg-white text-ink-soft'
                }`}
              >
                <Zap size={15} /> Instant
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Category chips */}
      <div className="no-scrollbar -mx-5 mt-6 flex gap-2 overflow-x-auto px-5 pb-2">
        {[{ id: 'all', name: 'All', icon: null }, ...CATEGORIES].map((c) => {
          const active = category === c.name;
          return (
            <button
              key={c.id}
              onClick={() => setCategory(c.name)}
              className={`relative inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                active ? 'text-white' : 'bg-white text-ink-soft shadow-card hover:text-indigo-600'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="cat-pill"
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 shadow-glow"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-2">
                {c.icon && <CategoryIcon name={c.icon} size={16} />}
                {c.name}
              </span>
            </button>
          );
        })}
      </div>

      {loadError && (
        <div className="card mt-6 p-6 text-center text-sm font-medium text-rose-500">{loadError}</div>
      )}

      {/* Results */}
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {results.map((shift, i) => (
            <motion.div
              key={shift.id}
              layout
              initial={{ opacity: 0, y: 30, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4, delay: Math.min(i * 0.04, 0.3) }}
            >
              <ShiftCard shift={shift} distance={shift.distance ?? undefined} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {!loading && !loadError && results.length === 0 && (
        <div className="card mt-6 p-10 text-center">
          <p className="text-4xl">🔍</p>
          <h3 className="mt-3 text-lg font-bold text-ink">No shifts found</h3>
          <p className="mt-1 text-sm text-ink-soft">
            Try a bigger distance, another area or a different category.
          </p>
          <button
            onClick={() => {
              setRadius(30);
              setCategory('All');
              setSearch('');
              setInstantOnly(false);
            }}
            className="btn-outline mt-5"
          >
            Reset filters
          </button>
        </div>
      )}
    </div>
  );
}

export default function ShiftsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-ink-soft">Loading shifts...</div>}>
      <ShiftsInner />
    </Suspense>
  );
}
