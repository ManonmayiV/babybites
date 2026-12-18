import Link from 'next/link';
import SoundToggle from './SoundToggle';

export default function SiteHeader({ cta }: { cta?: { href: string; label: string } }) {
  return (
    <header className="max-w-6xl mx-auto px-5 py-5 flex items-center justify-between">
      <Link href="/" className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-slate-900">
        <span className="grid place-items-center h-9 w-9 rounded-xl bg-brand-500 text-white text-lg shadow-sm" aria-hidden>🍼</span>
        BabyBites
      </Link>
      <nav className="flex items-center gap-3 sm:gap-5 text-sm font-medium text-slate-600">
        <SoundToggle />
        <Link href="/about" className="hover:text-slate-900">About</Link>
        {cta && (
          <Link href={cta.href} className="rounded-full bg-slate-900 px-4 py-2 text-white hover:bg-slate-700 transition">
            {cta.label}
          </Link>
        )}
      </nav>
    </header>
  );
}
