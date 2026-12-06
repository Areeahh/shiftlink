'use client';

// A tiny "fake database" that saves data in the browser (localStorage).
// Every component that uses the same key stays in sync automatically.
// Later you will replace this with Supabase calls.

import { useCallback, useEffect, useState } from 'react';

const EVENT = 'shiftlink-store-change';

export function useStore(key, initial) {
  const [value, setValue] = useState(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const read = () => {
      try {
        const raw = window.localStorage.getItem(key);
        setValue(raw ? JSON.parse(raw) : initial);
      } catch {
        setValue(initial);
      }
    };
    read();
    setReady(true);
    window.addEventListener(EVENT, read);
    return () => window.removeEventListener(EVENT, read);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const save = useCallback(
    (next) => {
      let current = initial;
      try {
        const raw = window.localStorage.getItem(key);
        current = raw ? JSON.parse(raw) : initial;
      } catch {}
      const v = typeof next === 'function' ? next(current) : next;
      try {
        window.localStorage.setItem(key, JSON.stringify(v));
      } catch {}
      setValue(v);
      window.dispatchEvent(new Event(EVENT));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key]
  );

  return [value, save, ready];
}

// Storage keys in one place
export const KEYS = {
  user: 'shiftlink_user',
  bookings: 'shiftlink_bookings',
  posted: 'shiftlink_posted_shifts',
  applicantStatus: 'shiftlink_applicant_status',
  available: 'shiftlink_available_now',
};
