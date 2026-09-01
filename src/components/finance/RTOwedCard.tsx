import { ArrowRight, Landmark } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import type { PlatformTotals } from '@/gql/type';
import { formatMoney } from '@/lib/features/utils/format';

/**
 * The liability: what every tutor could withdraw right now. MarzPay has to stay
 * funded above it, so it leads the page and is the only card in full colour.
 */
export function RTOwedCard({
  totals,
  isLoading,
}: {
  totals: PlatformTotals | null;
  isLoading: boolean;
}) {
  const currency = totals?.currency ?? 'UGX';
  const paid = totals?.totalWithdrawn ?? 0;
  const owed = totals?.outstandingWalletBalance ?? 0;
  const share = paid + owed > 0 ? Math.round((paid / (paid + owed)) * 100) : 0;

  return (
    <Card
      className="border-0 py-6 ring-0"
      style={{ backgroundColor: 'var(--rt-tint-pink)' }}
    >
      <CardContent className="grid items-center gap-6 px-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className="flex size-10 items-center justify-center rounded-lg bg-card"
              style={{ color: 'var(--rt-ink-pink)' }}
            >
              <Landmark aria-hidden size={19} strokeWidth={2.2} />
            </span>
            <h2 className="text-[15px] font-bold">Owed to tutors</h2>
          </div>
          {isLoading && !totals ? (
            <Skeleton className="h-12 w-64 max-w-full" />
          ) : (
            <span className="rt-numeric text-3xl leading-tight font-extrabold tracking-tight break-words sm:text-[2.6rem]">
              {totals ? formatMoney(owed, currency) : '—'}
            </span>
          )}
          <p className="text-[13px] text-muted-foreground">
            Keep the MarzPay account funded above this amount.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          {totals ? (
            <div className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-3 text-[13px]">
                <span className="text-muted-foreground">
                  Already paid out to tutors
                </span>
                <span className="rt-numeric font-extrabold">{share}%</span>
              </div>
              <Progress
                value={share}
                aria-label="Share already paid out to tutors"
                className="h-2 bg-card"
              />
            </div>
          ) : null}
          <Button asChild size="lg" className="w-full font-bold">
            <Link href="/cash-requests">
              Review withdrawals
              <ArrowRight aria-hidden />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
