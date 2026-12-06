import Link from 'next/link';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-indigo-100 bg-white/70">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-soft">
            ShiftLink connects students and job seekers with businesses that need hands for a few
            hours. Find a shift near you, book it, get paid.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-bold text-ink">For Workers</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-ink-soft">
            <li><Link className="hover:text-indigo-600" href="/shifts">Find shifts</Link></li>
            <li><Link className="hover:text-indigo-600" href="/signup">Create profile</Link></li>
            <li><Link className="hover:text-indigo-600" href="/worker/dashboard">My dashboard</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold text-ink">For Businesses</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-ink-soft">
            <li><Link className="hover:text-indigo-600" href="/business/post-shift">Post a shift</Link></li>
            <li><Link className="hover:text-indigo-600" href="/business/dashboard">Business dashboard</Link></li>
            <li><Link className="hover:text-indigo-600" href="/signup">Create account</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-indigo-50 py-5 text-center text-xs text-ink-faint">
        © {new Date().getFullYear()} ShiftLink · Built in Pakistan as an Advanced Web Development project
      </div>
    </footer>
  );
}
