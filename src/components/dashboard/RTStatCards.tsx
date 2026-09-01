import {
  GraduationCap,
  MonitorPlay,
  School,
  UsersRound,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatNumber } from '@/lib/features/utils/format';

type Tone = 'pink' | 'violet' | 'amber' | 'mint';

type Stat = {
  href: string;
  label: string;
  value: number | null;
  note: string | null;
  icon: LucideIcon;
  tone: Tone;
};

const thisWeek = (count: number | null) =>
  count === null
    ? null
    : count > 0
      ? `+${formatNumber(count)} this week`
      : 'None new this week';

/**
 * One pastel card per thing an admin counts. Each links to the page that
 * manages it, so the figure is also the way in.
 */
export function RTStatCards({
  students,
  teachers,
  schools,
  lessons,
  studentsThisWeek,
  teachersThisWeek,
  lessonsThisWeek,
  isLoading,
}: {
  students: number | null;
  teachers: number | null;
  schools: number | null;
  lessons: number | null;
  studentsThisWeek: number | null;
  teachersThisWeek: number | null;
  lessonsThisWeek: number | null;
  isLoading: boolean;
}) {
  const stats: Stat[] = [
    {
      href: '/students',
      label: 'Students',
      value: students,
      note: thisWeek(studentsThisWeek),
      icon: UsersRound,
      tone: 'pink',
    },
    {
      href: '/tutors',
      label: 'Teachers',
      value: teachers,
      note: thisWeek(teachersThisWeek),
      icon: GraduationCap,
      tone: 'violet',
    },
    {
      href: '/schools',
      label: 'Schools',
      value: schools,
      note: 'Offered at signup',
      icon: School,
      tone: 'amber',
    },
    {
      href: '/content',
      label: 'Lessons',
      value: lessons,
      note: thisWeek(lessonsThisWeek),
      icon: MonitorPlay,
      tone: 'mint',
    },
  ];

  return (
    <section
      aria-label="Key figures"
      className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4"
    >
      {stats.map((stat) => (
        <Link key={stat.href} href={stat.href} className="group rounded-xl">
          <Card
            className="relative h-full overflow-hidden border-0 ring-0 transition group-hover:-translate-y-0.5 group-hover:shadow-md"
            style={{ backgroundColor: `var(--rt-tint-${stat.tone})` }}
          >
            {/* A large faint copy of the icon, the card's watermark. */}
            <stat.icon
              aria-hidden
              strokeWidth={1.4}
              className="pointer-events-none absolute -right-4 -bottom-5 size-24 opacity-[0.08]"
              style={{ color: `var(--rt-ink-${stat.tone})` }}
            />
            <CardContent className="flex items-center gap-4">
              <span
                className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-card shadow-sm"
                style={{ color: `var(--rt-ink-${stat.tone})` }}
              >
                <stat.icon aria-hidden size={24} strokeWidth={2} />
              </span>
              <span className="relative flex min-w-0 flex-col gap-0.5">
                <span className="text-[13px] font-semibold text-muted-foreground">
                  {stat.label}
                </span>
                {isLoading && stat.value === null ? (
                  <Skeleton className="my-1 h-7 w-20" />
                ) : (
                  <span className="rt-numeric text-[1.75rem] leading-tight font-extrabold tracking-tight text-foreground">
                    {stat.value === null ? '—' : formatNumber(stat.value)}
                  </span>
                )}
                {stat.note ? (
                  <Badge
                    variant="secondary"
                    className="bg-card/70 font-bold"
                    style={{ color: `var(--rt-ink-${stat.tone})` }}
                  >
                    {stat.note}
                  </Badge>
                ) : null}
              </span>
            </CardContent>
          </Card>
        </Link>
      ))}
    </section>
  );
}
