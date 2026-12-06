'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, Star, X } from 'lucide-react';
import { api } from '@/lib/client';

// A pop-up where someone rates the other side of a finished shift.
// props: target = { bookingId, name }, tags = list of choices, onClose(), onDone()
export default function RatingModal({ target, tags, onClose, onDone }) {
  const [rating, setRating] = useState(0);
  const [picked, setPicked] = useState([]);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const toggleTag = (t) => setPicked((p) => (p.includes(t) ? p.filter((x) => x !== t) : p.length < 5 ? [...p, t] : p));

  const submit = async () => {
    if (!rating) return setError('Tap a star to pick your rating.');
    setBusy(true);
    setError('');
    const r = await api('/api/reviews', {
      method: 'POST',
      body: { bookingId: target.bookingId, rating, tags: picked, comment },
    });
    setBusy(false);
    if (!r.ok) return setError(r.error);
    onDone?.();
  };

  return (
    <AnimatePresence>
      {target && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] grid place-items-center bg-indigo-950/30 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40 }}
            onClick={(e) => e.stopPropagation()}
            className="card relative w-full max-w-md p-6"
          >
            <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 rounded-full p-1.5 text-ink-soft hover:bg-indigo-50">
              <X size={18} />
            </button>
            <h3 className="pr-8 text-xl font-extrabold text-ink">Rate {target.name}</h3>
            <p className="mt-1 text-sm text-ink-soft">Your honest rating helps everyone on ShiftLink.</p>

            <div className="mt-4 flex justify-center gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n} stars`}>
                  <Star
                    size={38}
                    className={n <= rating ? 'text-amber-400' : 'text-indigo-100'}
                    fill="currentColor"
                  />
                </button>
              ))}
            </div>

            <p className="label mt-5">What went well? (optional)</p>
            <div className="flex flex-wrap gap-2">
              {tags.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => toggleTag(t)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                    picked.includes(t)
                      ? 'border-indigo-500 bg-indigo-500 text-white'
                      : 'border-indigo-100 bg-white text-ink-soft hover:border-indigo-300'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <label className="label mt-5 block" htmlFor="rate-comment">Comment (optional)</label>
            <textarea
              id="rate-comment"
              rows={3}
              maxLength={300}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="input"
              placeholder="Say something short and kind..."
            />

            {error && <p className="mt-3 text-sm font-medium text-rose-500">{error}</p>}
            <button type="button" onClick={submit} disabled={busy} className="btn-primary mt-5 w-full disabled:opacity-60">
              {busy ? <Loader2 size={16} className="animate-spin" /> : 'Submit rating'}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
