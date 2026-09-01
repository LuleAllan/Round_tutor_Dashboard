'use client';

import {
  ArrowLeftRight,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  MonitorPlay,
  PanelLeftClose,
  PanelLeftOpen,
  Radio,
  School,
  Settings,
  Users,
  Wallet,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { RTAvatar } from '@/components/RTAvatar';
import { RTButton } from '@/components/RTButton';
import { RTLogo } from '@/components/RTLogo';
import { RTThemeToggle } from '@/components/RTThemeToggle';
import { useSidebarMode } from '@/hooks/use-sidebar-mode';
import { fetchPendingCashRequests, signOutAdmin } from '@/lib/features/action';
import { selectAuthUser } from '@/lib/features/slices/authSlice';
import {
  CASH_REQUEST_PAGE_SIZE,
  selectCashRequests,
} from '@/lib/features/slices/cashRequestsSlice';
import { selectProfile } from '@/lib/features/slices/profileSlice';
import { cn } from '@/lib/features/utils/cn';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';

const NAV = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  {
    href: '/cash-requests',
    label: 'Withdrawals',
    icon: ArrowLeftRight,
    badge: true,
  },
  // Teachers keep the `/tutors` route so profile links into it still work.
  { href: '/tutors', label: 'Teachers', icon: GraduationCap },
  { href: '/students', label: 'Students', icon: Users },
  { href: '/schools', label: 'Schools', icon: School },
  { href: '/finances', label: 'Finances', icon: Wallet },
  { href: '/content', label: 'Lessons', icon: MonitorPlay },
  { href: '/live-classes', label: 'Live classes', icon: Radio },
  { href: '/settings', label: 'Settings', icon: Settings },
] as const;

/** One size and weight for every icon in the rail and header. */
const ICON_PROPS = { size: 18, strokeWidth: 1.8, 'aria-hidden': true } as const;

export function RTAppShell({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const user = useAppSelector(selectAuthUser);
  const { profile } = useAppSelector(selectProfile);
  const { items: pendingRequests } = useAppSelector(selectCashRequests);
  const { isMini, toggle } = useSidebarMode();
  const [navOpen, setNavOpen] = useState(false);
  const loadedQueue = useRef(false);

  // The badge belongs to the rail, so the rail loads what it counts. Without
  // this it only appeared on the two pages that happen to fetch the queue, and
  // vanished on the others — which reads as "nothing is waiting" rather than
  // "not asked yet". The withdrawals page still fetches its own copy so its
  // Refresh button means something.
  useEffect(() => {
    if (loadedQueue.current) return;
    loadedQueue.current = true;
    void dispatch(fetchPendingCashRequests({ limit: CASH_REQUEST_PAGE_SIZE }));
  }, [dispatch]);

  const handleSignOut = async () => {
    await dispatch(signOutAdmin());
    router.replace('/sign-in');
  };

  const displayName = profile
    ? `${profile.firstName} ${profile.lastName}`
    : user
      ? `${user.firstName} ${user.lastName}`
      : 'Administrator';

  // Only worth a tooltip when the label it would repeat is hidden.
  const railTitle = (label: string) => (isMini ? label : undefined);

  return (
    <div className="flex min-h-dvh">
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-[var(--rt-sidebar-width)] flex-col border-r border-[var(--rt-border)] bg-[var(--rt-surface)] transition-transform lg:translate-x-0',
          navOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="rt-side-row flex items-center gap-2.5 px-5 py-6">
          <RTLogo size={36} className="shrink-0" />
          <span className="rt-side-label flex flex-col leading-tight">
            <span className="text-sm font-extrabold text-[var(--rt-text)]">
              RoundTutor
            </span>
            <span className="text-[12px] font-semibold tracking-wider text-[var(--rt-muted)] uppercase">
              Admin
            </span>
          </span>
        </div>

        <nav className="flex flex-1 flex-col gap-1 px-3" aria-label="Sections">
          {NAV.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            const showBadge = 'badge' in item && pendingRequests.length > 0;

            return (
              <Link
                key={item.href}
                href={item.href}
                // On a narrow screen the drawer closes with the tap that
                // navigates, rather than from an effect watching the route.
                onClick={() => setNavOpen(false)}
                aria-current={active ? 'page' : undefined}
                title={railTitle(item.label)}
                className={cn(
                  'rt-side-row relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition',
                  active
                    ? 'bg-[var(--rt-surface-selected)] text-[var(--rt-text)]'
                    : 'text-[var(--rt-text-secondary)] hover:bg-[var(--rt-surface-element)] hover:text-[var(--rt-text)]',
                )}
              >
                <span className="flex w-5 shrink-0 justify-center">
                  <item.icon {...ICON_PROPS} />
                </span>
                <span className="rt-side-label flex-1">{item.label}</span>
                {showBadge ? (
                  <span
                    className="rt-side-badge rt-numeric rounded-full bg-[var(--rt-accent-active)] px-2 py-0.5 text-[11px] font-bold text-white"
                    // Collapsed, the number is the only thing naming what it
                    // counts, so it says so out loud.
                    aria-label={`${pendingRequests.length} awaiting review`}
                  >
                    {pendingRequests.length}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[var(--rt-border)] p-3">
          <div className="rt-side-row flex items-center gap-3 rounded-lg px-2 py-2">
            <RTAvatar
              firstName={profile?.firstName ?? user?.firstName ?? 'A'}
              lastName={profile?.lastName ?? user?.lastName ?? 'D'}
              headshotUrl={profile?.headshotUrl}
              size={36}
            />
            <span className="rt-side-label flex min-w-0 flex-col leading-tight">
              <span className="truncate text-[13px] font-bold text-[var(--rt-text)]">
                {displayName}
              </span>
              <span className="truncate text-[12px] text-[var(--rt-muted)]">
                {profile?.email ?? user?.phoneNumber ?? ''}
              </span>
            </span>
          </div>
          <RTButton
            variant="ghost"
            size="sm"
            onClick={handleSignOut}
            title={railTitle('Sign out')}
            aria-label="Sign out"
            className="rt-side-row mt-1 w-full justify-start"
          >
            <span className="flex w-5 shrink-0 justify-center">
              <LogOut {...ICON_PROPS} />
            </span>
            <span className="rt-side-label">Sign out</span>
          </RTButton>
        </div>
      </aside>

      {navOpen ? (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setNavOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
        />
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-[var(--rt-sidebar-width)]">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-[var(--rt-border)] bg-[var(--rt-background)]/85 px-4 py-3 backdrop-blur lg:px-8">
          <RTButton
            variant="secondary"
            size="sm"
            className="lg:hidden"
            onClick={() => setNavOpen(true)}
            aria-label="Open navigation"
          >
            <Menu {...ICON_PROPS} />
          </RTButton>

          {/*
            The collapse control lives here rather than in the rail: at 4.75rem
            there is nowhere in the rail it would sit without crowding the logo,
            and here it stays in the same place in both states.
          */}
          <button
            type="button"
            onClick={toggle}
            aria-pressed={isMini}
            aria-label={isMini ? 'Expand sidebar' : 'Collapse sidebar'}
            title={isMini ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden size-9 items-center justify-center rounded-lg border border-[var(--rt-border)] bg-[var(--rt-surface)] text-[var(--rt-text-secondary)] transition hover:text-[var(--rt-text)] lg:flex"
          >
            {/* The icon shows where the rail is going, not where it is. */}
            {isMini ? (
              <PanelLeftOpen {...ICON_PROPS} />
            ) : (
              <PanelLeftClose {...ICON_PROPS} />
            )}
          </button>

          <span className="flex-1" />
          <RTThemeToggle />
        </header>

        <main className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col gap-6 px-4 py-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
