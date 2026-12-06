import Link from 'next/link';
import { Link2 } from 'lucide-react';

export default function Logo({ className = '' }) {
  return (
    <Link href="/" className={`group flex items-center gap-2 ${className}`}>
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-400 text-white shadow-glow transition-transform duration-300 group-hover:rotate-12">
        <Link2 size={18} strokeWidth={2.8} />
      </span>
      <span className="text-xl font-extrabold tracking-tight text-ink">
        Shift<span className="text-indigo-500">Link</span>
      </span>
    </Link>
  );
}
