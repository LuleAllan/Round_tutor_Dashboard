'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';

import { RTButton } from '@/components/RTButton';
import { cn } from '@/lib/features/utils/cn';
import { formatNumber } from '@/lib/features/utils/format';

type Props = {
  /** Zero-based, so it multiplies straight into a query offset. */
  page: number;
  /** Derived from the filtered total, so it shrinks with the filters. */
  pageCount: number;
  onChange: (page: number) => void;
  /**
   * Held shut while the page being moved to is still loading, so a second
   * click cannot put two requests in flight and let the slower one land last.
   */
  disabled?: boolean;
  /** What is being paged, for the landmark's name: "lessons", "tutors". */
  label: string;
  /**
   * Spacing and borders are the caller's, since a pager inside a card wants a
   * top border and one under a grid wants neither. `cn` is a plain join, so
   * nothing here would win against a conflicting utility passed in.
   */
  className?: string;
};

export function RTPagination({
  page,
  pageCount,
  onChange,
  disabled = false,
  label,
  className,
}: Props) {
  // A single page is not worth a control, so callers can render this
  // unconditionally rather than repeating the check.
  if (pageCount <= 1) return null;

  // Grouped and centred rather than spread edge to edge: both lists run the
  // full width of the console, where `justify-between` leaves the buttons
  // stranded at opposite sides of the screen from the count they belong to.
  return (
    <nav
      aria-label={`${label} pages`}
      className={cn('flex items-center justify-center gap-4', className)}
    >
      <RTButton
        variant="secondary"
        size="sm"
        disabled={page <= 0 || disabled}
        onClick={() => onChange(page - 1)}
      >
        <ChevronLeft size={16} aria-hidden className="-ml-1" />
        Previous
      </RTButton>
      {/*
        Announced rather than shown only, because on a slow page change this
        is the first thing that says the click registered — the rows are still
        skeletons at that point.
      */}
      <span
        aria-live="polite"
        className="rt-numeric text-[13px] text-[var(--rt-muted)]"
      >
        Page {formatNumber(page + 1)} of {formatNumber(pageCount)}
      </span>
      <RTButton
        variant="secondary"
        size="sm"
        disabled={page >= pageCount - 1 || disabled}
        onClick={() => onChange(page + 1)}
      >
        Next
        <ChevronRight size={16} aria-hidden className="-mr-1" />
      </RTButton>
    </nav>
  );
}
