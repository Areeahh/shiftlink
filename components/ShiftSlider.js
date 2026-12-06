'use client';

// A horizontal slider of shift cards (swipe on phone, arrows on desktop).

import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ShiftCard from './ShiftCard';

export default function ShiftSlider({ shifts }) {
  const ref = useRef(null);
  const scroll = (dir) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * (el.clientWidth * 0.8), behavior: 'smooth' });
  };

  return (
    <div className="relative">
      <div className="mb-4 flex justify-end gap-2">
        <button
          onClick={() => scroll(-1)}
          className="grid h-11 w-11 place-items-center rounded-full border border-indigo-100 bg-white text-indigo-600 shadow-card transition hover:bg-indigo-500 hover:text-white"
          aria-label="Previous"
        >
          <ChevronLeft size={20} />
        </button>
        <button
          onClick={() => scroll(1)}
          className="grid h-11 w-11 place-items-center rounded-full border border-indigo-100 bg-white text-indigo-600 shadow-card transition hover:bg-indigo-500 hover:text-white"
          aria-label="Next"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <div
        ref={ref}
        className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-6 pt-1"
      >
        {shifts.map((s) => (
          <div key={s.id} className="w-[84%] shrink-0 snap-start sm:w-[46%] lg:w-[31%]">
            <ShiftCard shift={s} />
          </div>
        ))}
      </div>
    </div>
  );
}
