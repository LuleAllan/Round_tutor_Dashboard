'use client';

import { Radio, FileText, Video, type LucideIcon } from 'lucide-react';
import { Label, Pie, PieChart } from 'recharts';

import {
  Card,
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
import { Skeleton } from '@/components/ui/skeleton';
import type { ContentCategory, PostContent } from '@/gql/type';
import { CONTENT_CATEGORIES, formatNumber } from '@/lib/features/utils/format';

export const CATEGORY_STYLE: Record<
  ContentCategory,
  { label: string; color: string; tone: string; icon: LucideIcon }
> = {
  TOPIC_SHORT: {
    label: 'Topic Shorts',
    color: 'var(--chart-1)',
    tone: 'pink',
    icon: Video,
  },
  PAST_PAPER: {
    label: 'Past papers',
    color: 'var(--chart-2)',
    tone: 'violet',
    icon: FileText,
  },
  LIVE: {
    label: 'Live',
    color: 'var(--chart-3)',
    tone: 'amber',
    icon: Radio,
  },
};

const chartConfig = Object.fromEntries(
  CONTENT_CATEGORIES.map((category) => [
    category,
    {
      label: CATEGORY_STYLE[category].label,
      color: CATEGORY_STYLE[category].color,
    },
  ]),
) satisfies ChartConfig;

/**
 * The mix of lessons tutors publish. Students buy each kind separately, so
 * the split is the shape of what is on sale. Counted over the lessons the
 * dashboard loads, which the description says.
 */
export function RTLessonTypesDonut({
  lessons,
  isLoading,
}: {
  lessons: PostContent[];
  isLoading: boolean;
}) {
  const slices = CONTENT_CATEGORIES.map((category) => {
    const ofKind = lessons.filter((lesson) => lesson.category === category);
    return {
      category,
      count: ofKind.length,
      views: ofKind.reduce((sum, lesson) => sum + lesson.viewCount, 0),
      fill: `var(--color-${category})`,
    };
  });
  const total = slices.reduce((sum, slice) => sum + slice.count, 0);

  return (
    <Card className="gap-4 py-6">
      <CardHeader className="px-6">
        <CardTitle className="text-[17px] font-extrabold">
          Lesson types
        </CardTitle>
        <CardDescription>
          Across the latest {formatNumber(lessons.length)} lessons
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 px-6">
        {isLoading && !lessons.length ? (
          <Skeleton className="mx-auto size-44 rounded-full" />
        ) : total === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No lessons published yet.
          </p>
        ) : (
          <>
            <ChartContainer
              config={chartConfig}
              className="mx-auto aspect-square h-[190px]"
            >
              <PieChart>
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent hideLabel nameKey="category" />}
                />
                <Pie
                  isAnimationActive={false}
                  data={slices.filter((slice) => slice.count > 0)}
                  dataKey="count"
                  nameKey="category"
                  innerRadius={60}
                  outerRadius={88}
                  paddingAngle={3}
                  cornerRadius={6}
                  strokeWidth={0}
                >
                  <Label
                    content={({ viewBox }) =>
                      viewBox && 'cx' in viewBox && 'cy' in viewBox ? (
                        <text
                          x={viewBox.cx}
                          y={viewBox.cy}
                          textAnchor="middle"
                          dominantBaseline="middle"
                        >
                          <tspan
                            x={viewBox.cx}
                            y={viewBox.cy}
                            className="fill-foreground text-3xl font-extrabold"
                          >
                            {formatNumber(total)}
                          </tspan>
                          <tspan
                            x={viewBox.cx}
                            y={(viewBox.cy ?? 0) + 22}
                            className="fill-muted-foreground text-xs"
                          >
                            lessons
                          </tspan>
                        </text>
                      ) : null
                    }
                  />
                </Pie>
              </PieChart>
            </ChartContainer>

            <ul className="flex flex-col gap-2.5">
              {slices.map((slice) => {
                const style = CATEGORY_STYLE[slice.category];
                const share = total
                  ? Math.round((slice.count / total) * 100)
                  : 0;
                const avgViews = slice.count
                  ? Math.round(slice.views / slice.count)
                  : null;

                return (
                  <li key={slice.category} className="flex items-center gap-3">
                    <span
                      className="flex size-9 shrink-0 items-center justify-center rounded-lg"
                      style={{
                        backgroundColor: `var(--rt-tint-${style.tone})`,
                        color: `var(--rt-ink-${style.tone})`,
                      }}
                    >
                      <style.icon aria-hidden size={17} strokeWidth={2.2} />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="text-sm font-bold">{style.label}</span>
                      <span className="text-[12px] text-muted-foreground">
                        {avgViews === null
                          ? 'None yet'
                          : `${formatNumber(avgViews)} views per lesson`}
                      </span>
                    </span>
                    <span className="rt-numeric text-right">
                      <span className="block text-sm font-extrabold">
                        {formatNumber(slice.count)}
                      </span>
                      <span className="block text-[12px] text-muted-foreground">
                        {share}%
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </CardContent>
    </Card>
  );
}
