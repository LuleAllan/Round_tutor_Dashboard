import { CircleCheckBig, Clock } from 'lucide-react';
import Link from 'next/link';

import { RTAvatar } from '@/components/RTAvatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { CashRequest } from '@/gql/type';
import {
  formatMoney,
  formatNumber,
  formatRelative,
  toDate,
} from '@/lib/features/utils/format';

/** Past this, a request is flagged rather than just listed. */
const WAITING_ALERT_DAYS = 3;
const DAY_MS = 24 * 60 * 60 * 1000;
const SHOWN = 4;

function daysWaiting(createdAt: string): number {
  const date = toDate(createdAt);
  return date ? Math.floor((Date.now() - date.getTime()) / DAY_MS) : 0;
}

/** Withdrawals waiting on an admin, oldest first — the queue is the order. */
export function RTReviewList({
  items,
  hasMore,
  isLoading,
}: {
  items: CashRequest[];
  hasMore: boolean;
  isLoading: boolean;
}) {
  const count = items.length;
  const countLabel = `${formatNumber(count)}${hasMore ? '+' : ''}`;

  return (
    <Card className="gap-3 py-5">
      <CardHeader className="px-5">
        <CardTitle className="flex items-center gap-2 text-[15px] font-extrabold">
          Needs review
          {count ? <Badge className="rt-numeric">{countLabel}</Badge> : null}
        </CardTitle>
        <CardAction>
          <Button variant="link" size="sm" asChild className="px-0">
            <Link href="/cash-requests">View all</Link>
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent className="px-3">
        {isLoading && !count ? (
          <div className="flex flex-col gap-3 px-2">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-12 rounded-lg" />
            ))}
          </div>
        ) : count === 0 ? (
          <div className="mx-2 flex flex-col items-center gap-2 rounded-xl bg-[var(--rt-tint-mint)] px-4 py-6 text-center">
            <CircleCheckBig
              aria-hidden
              size={30}
              strokeWidth={2}
              className="text-[var(--rt-ink-mint)]"
            />
            <p className="text-sm font-bold text-[var(--rt-ink-mint)]">
              All caught up
            </p>
            <p className="text-[12px] text-muted-foreground">
              No withdrawal is waiting for review.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-1">
            {items.slice(0, SHOWN).map((request) => {
              const days = daysWaiting(request.createdAt);

              return (
                <li key={request.id}>
                  <Link
                    href="/cash-requests"
                    className="flex items-center gap-3 rounded-lg p-2 transition hover:bg-muted"
                  >
                    <RTAvatar
                      firstName={request.teacher?.firstName ?? '?'}
                      lastName={request.teacher?.lastName ?? '?'}
                      size={38}
                    />
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="truncate text-sm font-bold">
                        {request.teacher
                          ? `${request.teacher.firstName} ${request.teacher.lastName}`
                          : 'Unknown teacher'}
                      </span>
                      {days >= WAITING_ALERT_DAYS ? (
                        <Badge className="bg-[var(--rt-tint-amber)] font-bold text-[var(--rt-ink-amber)]">
                          <Clock aria-hidden />
                          Waiting {days} days
                        </Badge>
                      ) : (
                        <span className="text-[12px] text-muted-foreground">
                          Asked {formatRelative(request.createdAt)}
                        </span>
                      )}
                    </span>
                    <span className="rt-numeric shrink-0 text-[13px] font-extrabold">
                      {formatMoney(request.amount, request.currency)}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>

      {count ? (
        <CardFooter className="border-0 bg-transparent px-5 pt-1 pb-0">
          <Button asChild className="h-10 w-full rounded-lg font-bold">
            <Link href="/cash-requests">
              {count > SHOWN ? `Review all ${countLabel}` : 'Review now'}
            </Link>
          </Button>
        </CardFooter>
      ) : null}
    </Card>
  );
}
