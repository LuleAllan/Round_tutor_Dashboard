'use client';

import {
  ArrowDownToLine,
  Landmark,
  Percent,
  Receipt,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import {
  Label,
  PolarAngleAxis,
  PolarRadiusAxis,
  RadialBar,
  RadialBarChart,
} from 'recharts';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import type { PlatformTotals } from '@/gql/type';
import { platformShareOf } from '@/lib/features/slices/financeSlice';
import {
  formatCompactMoney,
  formatMoney,
  formatNumber,
} from '@/lib/features/utils/format';

const chartConfig = {
  paid: { label: 'Paid out', color: 'var(--chart-2)' },
  owed: { label: 'Still in wallets', color: 'var(--chart-1)' },
} satisfies ChartConfig;

function Figure({
  label,
  amount,
  currency,
  icon: Icon,
  tone,
}: {
  label: string;
  amount: number;
  currency: string;
  icon: LucideIcon;
  tone: string;
}) {
  return (
    <li className="flex items-center gap-3 py-2.5">
      <span
        className="flex size-9 shrink-0 items-center justify-center rounded-lg"
        style={{
          backgroundColor: `var(--rt-tint-${tone})`,
          color: `var(--rt-ink-${tone})`,
        }}
      >
        <Icon aria-hidden size={17} strokeWidth={2.2} />
      </span>
      <span className="min-w-0 flex-1 truncate text-[13px] text-muted-foreground">
        {label}
      </span>
      <span
        className="rt-numeric shrink-0 text-sm font-extrabold"
        title={formatMoney(amount, currency)}
      >
        {formatCompactMoney(amount, currency)}
      </span>
    </li>
  );
}

/**
 * Platform money at a glance. The gauge answers the question an admin keeps
 * asking — how much of what tutors earned has reached them — and the figures
 * under it are the parts of that answer.
 */
export function RTEarningsCard({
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
    <Card className="gap-3 py-5">
      <CardHeader className="px-5">
        <CardTitle className="text-[15px] font-extrabold">Earnings</CardTitle>
        <CardDescription>
          {totals
            ? `From ${formatNumber(totals.collectionCount)} student ${totals.collectionCount === 1 ? 'payment' : 'payments'}`
            : 'All-time student payments'}
        </CardDescription>
        <CardAction>
          <Button variant="link" size="sm" asChild className="px-0">
            <Link href="/finances">Details</Link>
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent className="px-5">
        {!totals ? (
          isLoading ? (
            <Skeleton className="h-64 w-full rounded-xl" />
          ) : (
            <p className="py-10 text-center text-sm text-muted-foreground">
              The totals did not load. Refresh to try again.
            </p>
          )
        ) : (
          <>
            {/*
              A half-circle gauge: the chart is square, so the empty lower half
              is pulled up under the figures with a negative margin.
            */}
            <ChartContainer
              config={chartConfig}
              className="mx-auto -mb-24 aspect-square w-full max-w-[230px]"
            >
              <RadialBarChart
                data={[{ paid, owed }]}
                startAngle={180}
                endAngle={0}
                innerRadius={78}
                outerRadius={112}
              >
                <ChartTooltip
                  cursor={false}
                  content={
                    <ChartTooltipContent
                      hideLabel
                      formatter={(value, name) => (
                        <div className="flex w-full items-center justify-between gap-4">
                          <span className="text-muted-foreground">
                            {chartConfig[name as keyof typeof chartConfig]
                              ?.label ?? name}
                          </span>
                          <span className="rt-numeric font-bold text-foreground">
                            {formatCompactMoney(Number(value), currency)}
                          </span>
                        </div>
                      )}
                    />
                  }
                />
                {/* The sweep is the two parts together; left to itself the axis
                    scales to the larger part, and the second arc falls off. */}
                <PolarAngleAxis
                  type="number"
                  domain={[0, Math.max(paid + owed, 1)]}
                  tick={false}
                  axisLine={false}
                />
                <PolarRadiusAxis tick={false} tickLine={false} axisLine={false}>
                  <Label
                    content={({ viewBox }) =>
                      viewBox && 'cx' in viewBox && 'cy' in viewBox ? (
                        <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle">
                          <tspan
                            x={viewBox.cx}
                            y={(viewBox.cy ?? 0) - 18}
                            className="fill-foreground text-3xl font-extrabold"
                          >
                            {share}%
                          </tspan>
                          <tspan
                            x={viewBox.cx}
                            y={(viewBox.cy ?? 0) + 2}
                            className="fill-muted-foreground text-xs"
                          >
                            paid out to tutors
                          </tspan>
                        </text>
                      ) : null
                    }
                  />
                </PolarRadiusAxis>
                <RadialBar
                  isAnimationActive={false}
                  dataKey="paid"
                  stackId="money"
                  cornerRadius={6}
                  fill="var(--color-paid)"
                  className="stroke-card stroke-2"
                />
                <RadialBar
                  isAnimationActive={false}
                  dataKey="owed"
                  stackId="money"
                  cornerRadius={6}
                  fill="var(--color-owed)"
                  className="stroke-card stroke-2"
                />
              </RadialBarChart>
            </ChartContainer>

            <div className="flex justify-center gap-4 pb-2 text-[12px] text-muted-foreground">
              {(['paid', 'owed'] as const).map((key) => (
                <span key={key} className="flex items-center gap-1.5">
                  <span
                    aria-hidden
                    className="size-2.5 rounded-[3px]"
                    style={{ backgroundColor: chartConfig[key].color }}
                  />
                  {chartConfig[key].label}
                </span>
              ))}
            </div>

            <Separator />

            <ul className="flex flex-col divide-y">
              <Figure
                label="Students paid"
                amount={totals.totalCollected}
                currency={currency}
                icon={Receipt}
                tone="sky"
              />
              <Figure
                label="RoundTutor’s share"
                amount={platformShareOf(totals)}
                currency={currency}
                icon={Percent}
                tone="violet"
              />
              <Figure
                label="Paid to tutors"
                amount={totals.totalWithdrawn}
                currency={currency}
                icon={ArrowDownToLine}
                tone="mint"
              />
              <Figure
                label="Owed to tutors"
                amount={totals.outstandingWalletBalance}
                currency={currency}
                icon={Wallet}
                tone="pink"
              />
              <Figure
                label="MarzPay fees"
                amount={totals.totalFees + totals.totalWithdrawalFees}
                currency={currency}
                icon={Landmark}
                tone="amber"
              />
            </ul>
          </>
        )}
      </CardContent>
    </Card>
  );
}
