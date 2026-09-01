import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { PlatformTotals } from '@/gql/type';
import { platformShareOf } from '@/lib/features/slices/financeSlice';
import { formatMoney } from '@/lib/features/utils/format';

type Part = { label: string; amount: number; color: string };

function percentOf(amount: number, total: number): string {
  if (total <= 0 || amount <= 0) return '0%';
  const percent = (amount / total) * 100;
  return percent < 1 ? '<1%' : `${Math.round(percent)}%`;
}

/** One total, split. Every part is named and priced under the bar itself. */
function SplitBar({
  title,
  total,
  parts,
  currency,
}: {
  title: string;
  total: number;
  parts: Part[];
  currency: string;
}) {
  const sum = parts.reduce((running, part) => running + part.amount, 0);

  return (
    <section aria-label={title} className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="text-sm font-bold">{title}</h3>
        <span className="rt-numeric text-sm font-extrabold">
          {formatMoney(total, currency)}
        </span>
      </div>

      <div
        aria-hidden
        className="flex h-7 gap-0.5 overflow-hidden rounded-lg bg-muted"
      >
        {parts
          .filter((part) => part.amount > 0)
          .map((part) => (
            <span
              key={part.label}
              // The minimum keeps a small fee visible beside a large share.
              className="min-w-1 basis-0"
              style={{ flexGrow: part.amount, backgroundColor: part.color }}
            />
          ))}
      </div>

      <dl className="grid gap-3 sm:grid-cols-3">
        {parts.map((part) => (
          <div key={part.label} className="flex min-w-0 gap-2">
            <span
              aria-hidden
              className="mt-1 size-2.5 shrink-0 rounded-[3px]"
              style={{ backgroundColor: part.color }}
            />
            <div className="min-w-0">
              <dt className="text-[12px] text-muted-foreground">
                {part.label}
              </dt>
              <dd className="rt-numeric text-sm font-bold">
                {formatMoney(part.amount, currency)}{' '}
                <span className="text-[12px] font-medium text-muted-foreground">
                  {percentOf(part.amount, sum)}
                </span>
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Follows the money: what students paid, then what became of the tutors' part. */
export function RTMoneyFlow({
  totals,
  isLoading,
}: {
  totals: PlatformTotals | null;
  isLoading: boolean;
}) {
  return (
    <Card className="gap-5 py-6">
      <CardHeader className="px-6">
        <CardTitle className="text-[17px] font-extrabold">
          Where the money went
        </CardTitle>
        <CardDescription>
          How student payments are shared, and how much of the tutors’ part has
          reached them.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-6">
        {isLoading && !totals ? (
          <Skeleton className="h-55 w-full rounded-xl" />
        ) : !totals ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            The totals did not load. Refresh to try again.
          </p>
        ) : totals.totalCollected <= 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No student has paid for a subscription yet.
          </p>
        ) : (
          <div className="flex flex-col gap-7">
            <SplitBar
              title="Students paid"
              total={totals.totalCollected}
              currency={totals.currency}
              parts={[
                {
                  label: 'Credited to tutors',
                  amount: totals.totalTutorEarnings,
                  color: 'var(--chart-2)',
                },
                {
                  label: 'RoundTutor’s share',
                  amount: platformShareOf(totals),
                  color: 'var(--chart-5)',
                },
                {
                  label: 'MarzPay fees',
                  amount: totals.totalFees,
                  color: 'var(--muted-foreground)',
                },
              ]}
            />
            <SplitBar
              title="Tutor credit"
              total={totals.totalTutorEarnings}
              currency={totals.currency}
              parts={[
                {
                  label: 'Paid out',
                  amount: totals.totalWithdrawn,
                  color: 'var(--chart-4)',
                },
                {
                  label: 'Still in wallets',
                  amount: totals.outstandingWalletBalance,
                  color: 'var(--chart-1)',
                },
                {
                  label: 'Withdrawal fees',
                  amount: totals.totalWithdrawalFees,
                  color: 'var(--muted-foreground)',
                },
              ]}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
