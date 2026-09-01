import { Clock, Eye, Heart } from 'lucide-react';
import Link from 'next/link';

import { CATEGORY_STYLE } from '@/components/dashboard/RTLessonTypesDonut';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { PostContent } from '@/gql/type';
import {
  formatDuration,
  formatNumber,
  formatRelative,
} from '@/lib/features/utils/format';

const POPULAR_COUNT = 5;

// The padding, cancelled by the margin, keeps the scroll container from
// clipping the cards' ring and hover shadow.
const ROW_CLASS =
  '-m-2 grid auto-cols-[minmax(9.25rem,1fr)] grid-flow-col gap-3 overflow-x-auto p-2';

/**
 * The most-watched of the recent lessons, laid out as course cards. Without a
 * thumbnail a card falls back to its kind's colour and icon, so a row of new
 * uploads still reads as a shelf rather than as grey boxes.
 *
 * Always a single row: the cards share the width evenly, and where they would
 * get too narrow to read the row scrolls sideways instead of wrapping.
 */
export function RTPopularLessons({
  lessons,
  isLoading,
}: {
  lessons: PostContent[];
  isLoading: boolean;
}) {
  const popular = [...lessons]
    .sort((a, b) => b.viewCount - a.viewCount || b.likeCount - a.likeCount)
    .slice(0, POPULAR_COUNT);

  return (
    <section aria-label="Popular lessons" className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-[17px] font-extrabold tracking-tight">
            Popular lessons
          </h2>
          <p className="text-[13px] text-muted-foreground">
            Most watched among the latest uploads
          </p>
        </div>
        <Button variant="link" asChild className="px-0">
          <Link href="/content">All lessons</Link>
        </Button>
      </div>

      {isLoading && !lessons.length ? (
        <div className={ROW_CLASS}>
          {Array.from({ length: POPULAR_COUNT }, (_, index) => (
            <Skeleton key={index} className="h-48 rounded-xl" />
          ))}
        </div>
      ) : popular.length === 0 ? (
        <Card className="items-center py-12 text-sm text-muted-foreground">
          No lessons yet. They appear here as tutors publish.
        </Card>
      ) : (
        <ul className={ROW_CLASS}>
          {popular.map((lesson) => {
            const style = CATEGORY_STYLE[lesson.category];

            return (
              <li key={lesson.id}>
                <Link
                  href={`/content/${lesson.id}`}
                  className="group block h-full rounded-xl"
                >
                  <Card className="h-full gap-0 py-0 transition group-hover:-translate-y-0.5 group-hover:shadow-lg group-hover:ring-primary/40">
                    <div
                      className="relative aspect-[16/9] overflow-hidden"
                      style={{
                        backgroundColor: `var(--rt-tint-${style.tone})`,
                      }}
                    >
                      {lesson.thumbnailUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={lesson.thumbnailUrl}
                          alt=""
                          className="absolute inset-0 size-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <span
                          aria-hidden
                          className="absolute inset-0 flex items-center justify-center"
                          style={{ color: `var(--rt-ink-${style.tone})` }}
                        >
                          <span className="absolute size-16 rounded-full bg-card opacity-40" />
                          <style.icon
                            size={26}
                            strokeWidth={1.6}
                            className="relative"
                          />
                        </span>
                      )}

                      <Badge
                        className="absolute top-2 left-2 bg-card text-[10px] font-bold shadow-sm"
                        style={{ color: `var(--rt-ink-${style.tone})` }}
                      >
                        <style.icon aria-hidden />
                        {style.label}
                      </Badge>
                      <Badge className="rt-numeric absolute right-2 bottom-2 bg-black/70 text-[10px] text-white">
                        <Clock aria-hidden />
                        {formatDuration(lesson.durationSecs)}
                      </Badge>
                    </div>

                    <CardContent className="flex flex-1 flex-col gap-0.5 px-3 py-2.5">
                      <span className="line-clamp-2 text-[13px] leading-snug font-bold">
                        {lesson.topic}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        Part {lesson.partNumber},{' '}
                        {formatRelative(lesson.createdAt)}
                      </span>
                    </CardContent>

                    <CardFooter className="gap-3 bg-transparent px-3 py-2 text-[12px] text-muted-foreground">
                      <span className="rt-numeric inline-flex items-center gap-1.5">
                        <Eye aria-hidden size={13} />
                        <span className="font-bold text-foreground">
                          {formatNumber(lesson.viewCount)}
                        </span>
                        <span className="sr-only">views</span>
                      </span>
                      <span className="rt-numeric inline-flex items-center gap-1.5">
                        <Heart aria-hidden size={13} />
                        <span className="font-bold text-foreground">
                          {formatNumber(lesson.likeCount)}
                        </span>
                        <span className="sr-only">likes</span>
                      </span>
                    </CardFooter>
                  </Card>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
