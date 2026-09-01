import type { Metadata } from 'next';
import { Manrope } from 'next/font/google';

import { SIDEBAR_BOOTSTRAP_SCRIPT } from '@/hooks/use-sidebar-mode';
import { THEME_BOOTSTRAP_SCRIPT } from '@/hooks/use-theme-toggle';
import { Providers } from '@/lib/providers';

import './globals.css';

// Manrope is the type the RoundTutor apps use; keeping it here makes the three
// surfaces read as one product.
const manrope = Manrope({
  variable: '--font-manrope',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
});

export const metadata: Metadata = {
  title: 'RoundTutor Admin',
  description:
    'Review tutor withdrawals, tutors, and published lessons on RoundTutor.',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={manrope.variable}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: THEME_BOOTSTRAP_SCRIPT + SIDEBAR_BOOTSTRAP_SCRIPT,
          }}
        />
      </head>
      <body className="antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
