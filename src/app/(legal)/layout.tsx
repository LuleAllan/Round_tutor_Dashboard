import Link from 'next/link';

import { RTLogo } from '@/components/RTLogo';
import { RTThemeToggle } from '@/components/RTThemeToggle';

/**
 * Public pages, linked from the student and tutor apps and their store
 * listings. Deliberately outside `(console)`, so RTAuthGate never runs here.
 */
export default function LegalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-6 sm:px-8">
      <header className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 font-extrabold">
          <RTLogo size={36} />
          RoundTutor
        </div>
        <RTThemeToggle />
      </header>

      <main className="py-10">{children}</main>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-rt-border py-6 text-sm text-rt-muted">
        <span>© 2026 RoundTutor</span>
        <nav aria-label="Legal" className="flex gap-5">
          <Link href="/terms" className="hover:underline">
            Terms of Service
          </Link>
          <Link href="/privacy" className="hover:underline">
            Privacy Policy
          </Link>
        </nav>
      </footer>
    </div>
  );
}
