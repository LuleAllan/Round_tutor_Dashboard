'use client';

import { RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

import { RTEarningsCard } from '@/components/dashboard/RTEarningsCard';
import { RTLessonTypesDonut } from '@/components/dashboard/RTLessonTypesDonut';
import { RTLessonDayCalendar } from '@/components/dashboard/RTLessonDayCalendar';
import { RTPopularLessons } from '@/components/dashboard/RTPopularLessons';
import { RTReviewList } from '@/components/dashboard/RTReviewList';
import { RTSignupsChart } from '@/components/dashboard/RTSignupsChart';
import { RTStatCards } from '@/components/dashboard/RTStatCards';
import { RTTopTutors } from '@/components/dashboard/RTTopTutors';
import { RTWelcomeBanner } from '@/components/dashboard/RTWelcomeBanner';
import { RTButton } from '@/components/RTButton';
import { RTNotice } from '@/components/RTNotice';
import {
  fetchAdminStats,
  fetchContentFeed,
  fetchHealth,
  fetchPendingCashRequests,
  fetchPlatformTotals,
  fetchTutors,
} from '@/lib/features/action';
import {
  CASH_REQUEST_PAGE_SIZE,
  selectCashRequests,
} from '@/lib/features/slices/cashRequestsSlice';
import {
  CONTENT_DASHBOARD_SAMPLE,
  selectContent,
  selectLessonsPerWeek,
} from '@/lib/features/slices/contentSlice';
import { selectFinance } from '@/lib/features/slices/financeSlice';
import { selectProfile } from '@/lib/features/slices/profileSlice';
import { selectStats } from '@/lib/features/slices/statsSlice';
import {
  TUTOR_PAGE_SIZE,
  selectTutors,
} from '@/lib/features/slices/tutorsSlice';
import { formatRelative } from '@/lib/features/utils/format';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';

/** How often the "updated N ago" label re-renders while the page sits open. */
const FRESHNESS_TICK_MS = 30_000;

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const cashRequests = useAppSelector(selectCashRequests);
  const tutors = useAppSelector(selectTutors);
  const content = useAppSelector(selectContent);
  const lessonsPerWeek = useAppSelector(selectLessonsPerWeek);
  const { profile, health, healthError } = useAppSelector(selectProfile);
  const { totals, isLoadingTotals } = useAppSelector(selectFinance);
  const {
    stats,
    isLoading: isLoadingStats,
    error: statsError,
  } = useAppSelector(selectStats);

  // Null until the first load lands. The page is prerendered, so anything
  // read off the clock waits for this rather than baking the build's date in.
  const [fetchedAt, setFetchedAt] = useState<number | null>(null);
  // Ticked by the interval below purely to re-render the freshness label.
  const [, setClock] = useState(0);

  // Everything reloads in one pass, so "updated" is true of the whole page.
  const load = useCallback(
    () =>
      Promise.all([
        dispatch(fetchHealth()),
        dispatch(fetchAdminStats()),
        dispatch(fetchPendingCashRequests({ limit: CASH_REQUEST_PAGE_SIZE })),
        dispatch(fetchPlatformTotals()),
        dispatch(fetchTutors({ limit: TUTOR_PAGE_SIZE })),
        dispatch(fetchContentFeed({ limit: CONTENT_DASHBOARD_SAMPLE })),
      ]),
    [dispatch],
  );

  useEffect(() => {
    void load().then(() => setFetchedAt(Date.now()));
  }, [load]);

  useEffect(() => {
    const timer = setInterval(
      () => setClock((tick) => tick + 1),
      FRESHNESS_TICK_MS,
    );
    return () => clearInterval(timer);
  }, []);

  const isRefreshing =
    cashRequests.isLoading ||
    tutors.isLoading ||
    content.isLoading ||
    isLoadingTotals ||
    isLoadingStats;

  const now = fetchedAt ? new Date(fetchedAt) : null;
  const weeks = stats?.weeklySignups ?? [];
  const thisWeek = weeks[weeks.length - 1] ?? null;
  const latestLessonWeek = lessonsPerWeek[lessonsPerWeek.length - 1];
  const lessonsThisWeek = latestLessonWeek
    ? latestLessonWeek.inProgress
      ? latestLessonWeek.value
      : 0
    : null;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* The banner's greeting is the page's heading; this is its place. */}
        <p className="text-[13px] font-semibold text-rt-muted">
          Dashboard
        </p>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-2 text-[12px] text-rt-muted">
            {health && !healthError ? (
              <span
                className="size-2 shrink-0 rounded-full bg-rt-success"
                title={`API ${health.status.toLowerCase()}, checked ${formatRelative(health.timestamp)}`}
              />
            ) : null}
            {fetchedAt
              ? `Updated ${formatRelative(new Date(fetchedAt).toISOString())}`
              : null}
          </span>
          <RTButton
            variant="secondary"
            size="sm"
            onClick={() => void load().then(() => setFetchedAt(Date.now()))}
            loading={isRefreshing}
          >
            {isRefreshing ? null : <RefreshCw size={14} aria-hidden />}
            Refresh
          </RTButton>
        </div>
      </div>

      {healthError ? <RTNotice tone="error">{healthError}</RTNotice> : null}
      {statsError ? <RTNotice tone="error">{statsError}</RTNotice> : null}

      {/*
        Two columns from `xl`: the story of the platform on the left, and on
        the right the things an admin checks and acts on — the calendar, the
        withdrawal queue, money, the tutors doing best. Below `xl` the right
        column follows the left.
      */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="flex min-w-0 flex-col gap-6">
          <RTWelcomeBanner
            firstName={profile?.firstName ?? null}
            now={now}
            pendingCount={cashRequests.items.length}
            pendingHasMore={cashRequests.hasMore}
            joinedThisWeek={
              thisWeek ? thisWeek.students + thisWeek.teachers : null
            }
          />

          <RTStatCards
            students={stats?.studentCount ?? null}
            teachers={stats?.teacherCount ?? null}
            schools={stats?.schoolCount ?? null}
            lessons={content.isLoading && !content.total ? null : content.total}
            studentsThisWeek={thisWeek?.students ?? null}
            teachersThisWeek={thisWeek?.teachers ?? null}
            lessonsThisWeek={lessonsThisWeek}
            isLoading={isLoadingStats || content.isLoading}
          />

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
            <RTSignupsChart weeks={weeks} isLoading={isLoadingStats} />
            <RTLessonTypesDonut
              lessons={content.items}
              isLoading={content.isLoading}
            />
          </div>

          <RTPopularLessons
            lessons={content.items}
            isLoading={content.isLoading}
          />
        </div>

        <aside className="flex flex-col gap-6" aria-label="At a glance">
          <RTLessonDayCalendar today={now} lessons={content.items} />
          <RTReviewList
            items={cashRequests.items}
            hasMore={cashRequests.hasMore}
            isLoading={cashRequests.isLoading}
          />
          <RTEarningsCard totals={totals} isLoading={isLoadingTotals} />
          <RTTopTutors tutors={tutors.items} isLoading={tutors.isLoading} />
        </aside>
      </div>
    </>
  );
}
