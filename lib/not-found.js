import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-5 py-28 text-center">
      <p className="text-6xl">🧭</p>
      <h1 className="mt-4 text-3xl font-extrabold text-ink">Page not found</h1>
      <p className="mt-2 text-ink-soft">That page does not exist. Let&apos;s get you back on track.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary">Go home</Link>
        <Link href="/shifts" className="btn-outline">Find shifts</Link>
      </div>
    </div>
  );
}