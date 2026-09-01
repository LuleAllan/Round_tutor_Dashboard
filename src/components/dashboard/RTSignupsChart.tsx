'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import { Skeleton } from '@/components/ui/skeleton';
import type { WeeklySignups } from '@/gql/type';
import { formatNumber } from '@/lib/features/utils/format';

const chartConfig = {
  students: { label: 'Students', color: 'var(--chart-1)' },
  teachers: { label: 'Teachers', color: 'var(--chart-2)' },
} satisfies ChartConfig;

/** "7 Sep" from "2026-09-07", read as a calendar date, not a UTC instant. */
function weekLabel(weekStart: string): string {
  const [year, month, day] = weekStart.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
  });
}

/**
 * New students and teachers per week, on one shared axis. Teachers are far
 * fewer, and rescaling them to look level with students would hide the ratio
 * the platform runs on.
 */
export function RTSignupsChart({
  weeks,
  isLoading,
}: {
  weeks: WeeklySignups[];
  isLoading: boolean;
}) {
  const data = weeks.map((week, index) => ({
    label: index === weeks.length - 1 ? 'Now' : weekLabel(week.weekStart),
    caption:
      index === weeks.length - 1
        ? `This week, so far`
        : `Week of ${weekLabel(week.weekStart)}`,
    students: week.students,
    teachers: week.teachers,
  }));
  const students = weeks.reduce((sum, week) => sum + week.students, 0);
  const teachers = weeks.reduce((sum, week) => sum + week.teachers, 0);

  return (
    <Card className="gap-4 py-6">
      <CardHeader className="px-6">
        <CardTitle className="text-[17px] font-extrabold">
          New signups
        </CardTitle>
        <CardDescription>
          {formatNumber(students)} students and {formatNumber(teachers)}{' '}
          teachers in the last {weeks.length || 8} weeks
        </CardDescription>
      </CardHeader>
      <CardContent className="px-4">
        {isLoading && !weeks.length ? (
          <Skeleton className="h-[290px] w-full rounded-xl" />
        ) : (
          <ChartContainer
            config={chartConfig}
            className="aspect-auto h-[290px] w-full"
          >
            <BarChart data={data} barGap={4} margin={{ left: -12, right: 8 }}>
              <CartesianGrid vertical={false} strokeDasharray="4 4" />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tickMargin={10}
                interval="preserveStartEnd"
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
                width={44}
              />
              <ChartTooltip
                cursor={{ fill: 'var(--muted)', radius: 8 }}
                content={
                  <ChartTooltipContent
                    labelFormatter={(_, payload) =>
                      payload?.[0]?.payload?.caption ?? ''
                    }
                  />
                }
              />
              <ChartLegend content={<ChartLegendContent />} />
              <Bar
                isAnimationActive={false}
                dataKey="students"
                fill="var(--color-students)"
                radius={[8, 8, 2, 2]}
                maxBarSize={20}
              />
              <Bar
                isAnimationActive={false}
                dataKey="teachers"
                fill="var(--color-teachers)"
                radius={[8, 8, 2, 2]}
                maxBarSize={20}
              />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
