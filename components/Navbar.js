'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from './AuthProvider';
import { initials } from '@/lib/utils';

const LINKS = [
  { label: 'Find Shifts', href: '/shifts' },
  { label: 'How It Works', href: '/#how' },
  { label: 'For Businesses', href: '/#businesses' },
  { label: 'Why ShiftLink', href: '/#why' },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, ready, logout } = useAuth();
  const [hovered, setHovered] = useState(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Make the bar a little stronger after you scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the mobile menu when the page changes
  useEffect(() => setOpen(false), [pathname]);

  const dashboardHref = user?.role === 'business' ? '/business/dashboard' : '/worker/dashboard';

  return (
    <>
      <motion.header
        initial={{ y: -90, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-4"
      >
        <nav
          className={`mx-auto flex max-w-6xl items-center justify-between rounded-full border px-3 py-2 backdrop-blur-xl transition-all duration-300 sm:px-5 ${
            scrolled
              ? 'border-indigo-100 bg-white/90 shadow-soft'
              : 'border-white/70 bg-white/60 shadow-card'
          }`}
        >
          <Logo />

          {/* Desktop links with a sliding highlight */}
          <ul className="hidden items-center gap-1 lg:flex" onMouseLeave={() => setHovered(null)}>
            {LINKS.map((l) => {
              const active = pathname === l.href;
              return (
                <li key={l.href} className="relative">
                  <Link
                    href={l.href}
                    onMouseEnter={() => setHovered(l.href)}
                    className={`relative z-10 block rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                      active || hovered === l.href ? 'text-indigo-700' : 'text-ink-soft'
                    }`}
                  >
                    {l.label}
                  </Link>
                  {hovered === l.href && (
                    <motion.span
                      layoutId="nav-hover"
                      className="absolute inset-0 rounded-full bg-indigo-50"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  {active && (
                    <motion.span
                      layoutId="nav-dot"
                      className="absolute -bottom-0.5 left-1/2 h-1 w-5 -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-400"
                    />
                  )}
                </li>
              );
            })}
          </ul>

          {/* Right side buttons */}
          <div className="flex items-center gap-2">
            {ready && user ? (
              <>
                <Link
                  href={dashboardHref}
                  className="hidden items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-ink-soft transition hover:bg-indigo-50 hover:text-indigo-700 sm:flex"
                >
                  <LayoutDashboard size={16} /> Dashboard
                </Link>
                <div className="hidden items-center gap-2 sm:flex">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-400 text-xs font-bold text-white">
                    {initials(user.name)}
                  </span>
                  <button
                    onClick={() => {
                      logout();
                      router.push('/');
                    }}
                    className="rounded-full p-2 text-ink-soft transition hover:bg-rose-50 hover:text-rose-500"
                    aria-label="Log out"
                    title="Log out"
                  >
                    <LogOut size={18} />
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden rounded-full px-4 py-2 text-sm font-semibold text-ink-soft transition hover:bg-indigo-50 hover:text-indigo-700 sm:block"
                >
                  Log In
                </Link>
                <Link
                  href="/signup"
                  className="hidden items-center gap-1.5 rounded-full border-2 border-indigo-500 bg-white px-5 py-2 text-sm font-bold text-indigo-600 transition-all hover:bg-indigo-500 hover:text-white sm:inline-flex"
                >
                  Looking for work? <ArrowRight size={15} />
                </Link>
              </>
            )}

            <button
              onClick={() => setOpen(true)}
              className="grid h-10 w-10 place-items-center rounded-full bg-indigo-50 text-indigo-600 lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
          </div>
        </nav>
      </motion.header>

      {/* Mobile menu: slides in from the right */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-[60] bg-indigo-950/20 backdrop-blur-sm"
            />
            <motion.aside
              key="drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 34 }}
              className="fixed right-0 top-0 z-[70] flex h-full w-[82%] max-w-sm flex-col bg-white p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <Logo />
                <button
                  onClick={() => setOpen(false)}
                  className="grid h-10 w-10 place-items-center rounded-full bg-indigo-50 text-indigo-600"
                  aria-label="Close menu"
                >
                  <X size={20} />
                </button>
              </div>

              <ul className="mt-8 space-y-1">
                {LINKS.map((l, i) => (
                  <motion.li
                    key={l.href}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.08 * i + 0.1 }}
                  >
                    <Link
                      href={l.href}
                      className="flex items-center justify-between rounded-2xl px-4 py-3.5 text-base font-semibold text-ink transition hover:bg-indigo-50"
                    >
                      {l.label}
                      <ArrowRight size={16} className="text-indigo-400" />
                    </Link>
                  </motion.li>
                ))}
              </ul>

              <div className="mt-auto space-y-3">
                {ready && user ? (
                  <>
                    <Link href={dashboardHref} className="btn-primary w-full">
                      Dashboard
                    </Link>
                    <button
                      onClick={() => {
                        logout();
                        setOpen(false);
                        router.push('/');
                      }}
                      className="btn-outline w-full"
                    >
                      Log out
                    </button>
                  </>
                ) : (
                  <>
                    <Link href="/signup" className="btn-primary w-full">
                      Sign Up
                    </Link>
                    <Link href="/login" className="btn-outline w-full">
                      Log In
                    </Link>
                  </>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
