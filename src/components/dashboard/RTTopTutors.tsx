import Link from 'next/link';

import { RTAvatar } from '@/components/RTAvatar';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { Tutor } from '@/gql/type';
import { formatNumber, schoolName, tutorName } from '@/lib/features/utils/format';
import { cn } from '@/lib/utils';

/** Gold, silver and bronze for the podium; everyone after is plain. */
const MEDALS = ['#f5b82e', '#a8b3c2', '#d08a5a'];

/**
 * The tutors with the most students. It ranks the tutors the dashboard has
 * loaded, which on a small platform is all of them.
 */
export function RTTopTutors({
  tutors,
  isLoading,
}: {
  tutors: Tutor[];
  isLoading: boolean;
}) {
  const top = [...tutors]
    .sort((a, b) => b.subscriberCount - a.subscriberCount)
    .slice(0, 5);

  return (
    <Card className="gap-3 py-5">
      <CardHeader className="px-5">
        <CardTitle className="text-[15px] font-extrabold">Top tutors</CardTitle>
        <CardAction>
          <Button variant="link" size="sm" asChild className="px-0">
            <Link href="/tutors">View all</Link>
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent className="px-3">
        {isLoading && !tutors.length ? (
          <div className="flex flex-col gap-3 px-2">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-12 rounded-lg" />
            ))}
          </div>
        ) : top.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            Tutors appear here once students subscribe.
          </p>
        ) : (
          <ol className="flex flex-col gap-1">
            {top.map((tutor, index) => (
              <li key={tutor.id}>
                <Link
                  href={`/tutors/${tutor.id}`}
                  className="flex items-center gap-3 rounded-lg p-2 transition hover:bg-muted"
                >
                  <span className="relative shrink-0">
                    <RTAvatar
                      firstName={tutor.firstName}
                      lastName={tutor.lastName}
                      headshotUrl={tutor.headshotUrl}
                      size={42}
                    />
                    <span
                      className={cn(
                        'rt-numeric absolute -right-1 -bottom-1 z-10 flex size-5 items-center justify-center rounded-full border-2 border-card text-[10px] font-extrabold',
                        index < MEDALS.length
                          ? 'text-white'
                          : 'bg-muted text-muted-foreground',
                      )}
                      style={
                        index < MEDALS.length
                          ? { backgroundColor: MEDALS[index] }
                          : undefined
                      }
                    >
                      <span className="sr-only">Rank </span>
                      {index + 1}
                    </span>
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-sm font-bold">
                      {tutorName(tutor)}
                    </span>
                    <span className="truncate text-[12px] text-muted-foreground">
                      {schoolName(tutor)}
                    </span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end">
                    <span className="rt-numeric text-sm font-extrabold">
                      {formatNumber(tutor.subscriberCount)}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {tutor.subscriberCount === 1 ? 'student' : 'students'}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
