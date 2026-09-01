import Link from 'next/link';

import { RTLearningIllustration } from '@/components/dashboard/RTLearningIllustration';
import { Button } from '@/components/ui/button';
import { formatNumber } from '@/lib/features/utils/format';

function greeting(hour: number): string {
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

/**
 * The top of the dashboard: who is signed in, what day it is, and the one
 * thing waiting on them.
 *
 * The deep end of the gradient sits under the text — white on the brand pink
 * itself is too faint to read — and the lighter end goes behind the picture,
 * where nothing has to be legible.
 */
export function RTWelcomeBanner({
  firstName,
  now,
  pendingCount,
  pendingHasMore,
  joinedThisWeek,
}: {
  firstName: string | null;
  /** Null until the first load lands, so the prerender bakes in no date. */
  now: Date | null;
  pendingCount: number;
  pendingHasMore: boolean;
  /** Students and teachers who joined this week so far; null when unknown. */
  joinedThisWeek: number | null;
}) {
  const pendingLabel = `${formatNumber(pendingCount)}${pendingHasMore ? '+' : ''}`;

  return (
    <section
      aria-label="Welcome"
      className="rt-on-brand relative overflow-hidden rounded-3xl bg-[linear-gradient(110deg,#c81d5e_0%,#dc2f6f_45%,#f44b87_100%)] text-white"
    >
      {/* Decorative rings, the banner's texture. */}
      <span
        aria-hidden
        className="absolute -top-16 -left-10 size-48 rounded-full border-[28px] border-white/[0.07]"
      />
      <span
        aria-hidden
        className="absolute -right-12 -bottom-24 size-72 rounded-full bg-white/[0.08]"
      />

      <div className="relative grid items-center gap-4 p-6 sm:p-8 md:grid-cols-[minmax(0,1fr)_17rem] lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex flex-col gap-4">
          <span className="w-fit rounded-full bg-white/15 px-3 py-1 text-[13px] font-semibold">
            {now
              ? now.toLocaleDateString('en-GB', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })
              : 'Today'}
          </span>

          <div className="flex flex-col gap-2">
            <h1 className="text-[clamp(1.7rem,3.2vw,2.4rem)] leading-tight font-extrabold tracking-tight">
              {now ? greeting(now.getHours()) : 'Welcome back'}
              {firstName ? `, ${firstName}` : ''}!
            </h1>
            <p className="max-w-lg text-[15px] leading-relaxed text-white/90">
              {pendingCount > 0 ? (
                <>
                  <strong className="font-extrabold text-white">
                    {pendingLabel}{' '}
                    {pendingCount === 1 ? 'withdrawal is' : 'withdrawals are'}
                  </strong>{' '}
                  waiting for your review.
                </>
              ) : (
                'Every withdrawal request has been reviewed.'
              )}{' '}
              {joinedThisWeek !== null && joinedThisWeek > 0
                ? `${formatNumber(joinedThisWeek)} new ${
                    joinedThisWeek === 1
                      ? 'learner or tutor has'
                      : 'learners and tutors have'
                  } joined this week.`
                : 'Here is how RoundTutor is doing today.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              asChild
              size="lg"
              className="h-11 rounded-xl bg-white px-5 font-bold text-[#c81d5e] shadow-[0_6px_16px_-6px_rgb(0_0_0/0.35)] hover:bg-white/90"
            >
              <Link href="/cash-requests">
                {pendingCount > 0 ? 'Review withdrawals' : 'View withdrawals'}
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-11 rounded-xl border-2 border-white/60 bg-transparent px-5 font-bold text-white hover:bg-white/10 hover:text-white dark:border-white/60 dark:bg-transparent dark:hover:bg-white/10"
            >
              <Link href="/finances">See finances</Link>
            </Button>
          </div>
        </div>

        <RTLearningIllustration className="hidden w-full md:block" />
      </div>
    </section>
  );
}
