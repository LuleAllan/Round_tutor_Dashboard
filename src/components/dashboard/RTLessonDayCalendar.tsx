'use client';

import { addDays, addMonths, format, isSameDay, startOfDay } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { PostContent } from '@/gql/type';
import { toDate } from '@/lib/features/utils/format';

// A physical beech desk calendar, so the wood keeps its colour in dark mode.
const WOOD_FACE = 'linear-gradient(180deg, #f3dfc0 0%, #e2c194 100%)';
const WOOD_TOP = 'linear-gradient(180deg, #f9ecd6 0%, #efd9b6 100%)';
const WOOD_TRAY = 'linear-gradient(180deg, #ecd2a8 0%, #d6b183 100%)';
const INK = '#2a1b10';

/** One cube: the engraved face, with the next value peeking upside down on top. */
function Block({
  face,
  peek,
  className,
  faceClassName,
}: {
  face: string;
  peek: string;
  className: string;
  faceClassName: string;
}) {
  return (
    <div
      aria-hidden
      className={`flex flex-col overflow-hidden rounded-[5px] shadow-[inset_0_-1px_0_rgba(0,0,0,0.12),0_1px_2px_rgba(60,35,10,0.25)] ${className}`}
    >
      <div
        className="flex h-4 items-center justify-center border-b border-black/10"
        style={{ background: WOOD_TOP }}
      >
        <span
          className="rotate-180 text-[9px] font-extrabold tracking-wider opacity-35"
          style={{ color: INK }}
        >
          {peek}
        </span>
      </div>
      <div
        className={`flex flex-1 items-start justify-center pt-1.5 ${faceClassName}`}
        style={{
          background: WOOD_FACE,
          color: INK,
          textShadow: '0 1px 0 rgba(255,255,255,0.4)',
        }}
      >
        {face}
      </div>
    </div>
  );
}

/**
 * A wooden desk calendar turned to the day the latest lesson went up. The
 * arrows turn it between publishing days, since an empty day has nothing to show.
 */
export function RTLessonDayCalendar({
  today,
  lessons,
}: {
  /** Null until the page has loaded on the client, so the prerender bakes in no date. */
  today: Date | null;
  lessons: PostContent[];
}) {
  // Null follows the latest lesson, so the card moves to it once the feed loads.
  const [pickedDay, setPickedDay] = useState<Date | null>(null);

  const published = lessons
    .map((lesson) => ({ lesson, at: toDate(lesson.createdAt) }))
    .filter((entry): entry is { lesson: PostContent; at: Date } => !!entry.at)
    .sort((a, b) => a.at.getTime() - b.at.getTime());

  const publishingDays = published.reduce<Date[]>((days, { at }) => {
    const day = startOfDay(at);
    const last = days[days.length - 1];
    return last && isSameDay(last, day) ? days : [...days, day];
  }, []);

  const latestDay = publishingDays[publishingDays.length - 1] ?? null;
  const day = pickedDay ?? latestDay ?? (today ? startOfDay(today) : null);

  if (!day) {
    return (
      <Card className="gap-0 py-3">
        <CardContent className="px-3">
          <Skeleton className="h-[300px] w-full rounded-lg" />
        </CardContent>
      </Card>
    );
  }

  const earlierDay = publishingDays.findLast((d) => d < day) ?? null;
  const laterDay = publishingDays.find((d) => d > day) ?? null;
  const onLatest = latestDay !== null && isSameDay(day, latestDay);
  const [tens, ones] = format(day, 'dd');

  return (
    <Card className="gap-0 py-3">
      <CardContent className="flex flex-col gap-4 px-3">
        <div className="flex items-center gap-1 px-1">
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="text-[15px] font-extrabold">
              {onLatest ? 'Latest publishing day' : 'Publishing day'}
            </span>
            <span className="text-[12px] text-muted-foreground">
              {format(day, 'EEEE d MMMM yyyy')}
            </span>
          </div>
          {latestDay && !onLatest ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPickedDay(null)}
            >
              Latest
            </Button>
          ) : null}
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Earlier publishing day"
            disabled={!earlierDay}
            onClick={() => earlierDay && setPickedDay(earlierDay)}
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Later publishing day"
            disabled={!laterDay}
            onClick={() => laterDay && setPickedDay(laterDay)}
          >
            <ChevronRight />
          </Button>
        </div>

        <figure className="flex flex-col items-center px-1">
          <figcaption className="sr-only">
            {format(day, 'EEEE d MMMM yyyy')}
          </figcaption>
          <div className="relative z-0 flex items-start gap-1">
            <Block
              face={format(day, 'EEE').toUpperCase()}
              peek={format(addDays(day, 1), 'EEE').toUpperCase()}
              className="h-[92px] w-[74px]"
              faceClassName="text-[20px] font-extrabold tracking-wide"
            />
            <Block
              face={tens}
              peek={String((Number(tens) + 1) % 4)}
              className="h-[104px] w-[54px]"
              faceClassName="rt-numeric text-[52px] leading-none font-extrabold"
            />
            <Block
              face={ones}
              peek={String((Number(ones) + 1) % 10)}
              className="h-[104px] w-[54px]"
              faceClassName="rt-numeric text-[52px] leading-none font-extrabold"
            />
            <Block
              face={format(day, 'MMM').toUpperCase()}
              peek={format(addMonths(day, 1), 'MMM').toUpperCase()}
              className="h-[92px] w-[74px]"
              faceClassName="text-[20px] font-extrabold tracking-wide"
            />
          </div>
          {/* The tray hides the cubes' lower faces, as the real stand does. */}
          <div
            aria-hidden
            className="relative z-10 -mt-6 flex h-10 w-full items-end justify-center rounded-[6px] pb-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_2px_4px_rgba(60,35,10,0.25)]"
            style={{ background: WOOD_TRAY }}
          >
            <span
              className="rt-numeric text-[11px] font-extrabold tracking-[0.3em] opacity-60"
              style={{ color: INK }}
            >
              {format(day, 'yyyy')}
            </span>
          </div>
        </figure>

        {latestDay ? null : (
          <p className="px-2 text-[12px] text-muted-foreground">
            No lessons published yet
          </p>
        )}
      </CardContent>
    </Card>
  );
}
