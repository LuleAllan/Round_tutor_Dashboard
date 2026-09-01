'use client';

import { Play } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import { RTEmptyState } from '@/components/RTEmptyState';
import { RTNotice } from '@/components/RTNotice';
import { RTPageHeader } from '@/components/RTPageHeader';
import { RTPagination } from '@/components/RTPagination';
import { RTSearchInput } from '@/components/RTSearchInput';
import { RTSkeleton } from '@/components/RTSkeleton';
import type { ContentCategory } from '@/gql/type';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { fetchContentFeed, fetchTutors } from '@/lib/features/action';
import {
  CONTENT_PAGE_SIZE,
  categoryChanged,
  searchChanged,
  selectContent,
  subjectChanged,
  tutorChanged,
} from '@/lib/features/slices/contentSlice';
import {
  TUTOR_PAGE_SIZE,
  selectTutors,
} from '@/lib/features/slices/tutorsSlice';
import {
  CONTENT_CATEGORIES,
  categoryLabel,
  formatDuration,
  formatRelative,
  pluralise,
  tutorName,
} from '@/lib/features/utils/format';
import { cn } from '@/lib/features/utils/cn';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';

export default function ContentPage() {
  const dispatch = useAppDispatch();
  const {
    items,
    total,
    isLoading,
    error,
    search,
    category,
    tutorId,
    subjectId,
  } = useAppSelector(selectContent);
  const { items: tutors } = useAppSelector(selectTutors);
  const [term, setTerm] = useState(search);
  const debouncedTerm = useDebouncedValue(term);
  // Zero-based, so it multiplies straight into the offset. Both the search box
  // and the category chips reset it: page 5 of one category is not page 5 of
  // another.
  const [page, setPage] = useState(0);

  // The filter needs names to offer, and this screen is reachable without
  // passing through the tutors page first.
  useEffect(() => {
    void dispatch(fetchTutors({ limit: TUTOR_PAGE_SIZE }));
  }, [dispatch]);

  useEffect(() => {
    dispatch(searchChanged(debouncedTerm));
    void dispatch(
      fetchContentFeed({
        limit: CONTENT_PAGE_SIZE,
        offset: page * CONTENT_PAGE_SIZE,
        ...(debouncedTerm.trim() ? { search: debouncedTerm.trim() } : {}),
        ...(category ? { category } : {}),
        ...(tutorId ? { tutorId } : {}),
        ...(subjectId ? { subjectId } : {}),
      }),
    );
  }, [dispatch, debouncedTerm, category, tutorId, subjectId, page]);

  const filters: (ContentCategory | null)[] = [null, ...CONTENT_CATEGORIES];
  // `total` is the count under the current search and filter, so the pager
  // shrinks with them. At least one page, so an empty result never reads
  // "of 0".
  const pageCount = Math.max(Math.ceil(total / CONTENT_PAGE_SIZE), 1);
  // Narrowed to the chosen teacher, since a subject belongs to one of them.
  // With no teacher chosen every subject is on offer, named by its class so
  // two tutors teaching "Biology" stay tellable apart.
  const subjectOptions = (
    tutorId
      ? (tutors.find((tutor) => tutor.id === tutorId)?.subjects ?? [])
      : tutors.flatMap((tutor) => tutor.subjects)
  )
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <>
      <RTPageHeader
        title="Lessons"
        description="Everything published across every tutor — the same feed students see."
        actions={
          <RTSearchInput
            label="Search lessons by topic"
            placeholder="Search by topic"
            value={term}
            onChange={(value) => {
              setTerm(value);
              setPage(0);
            }}
          />
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        {filters.map((value) => (
          <button
            key={value ?? 'all'}
            type="button"
            aria-pressed={category === value}
            onClick={() => {
              dispatch(categoryChanged(value));
              setPage(0);
            }}
            className={cn(
              'h-8 rounded-full border px-3.5 text-[13px] font-semibold transition',
              category === value
                ? 'border-transparent bg-[var(--rt-accent-active)] text-white'
                : 'border-[var(--rt-border)] bg-[var(--rt-surface)] text-[var(--rt-text-secondary)] hover:text-[var(--rt-text)]',
            )}
          >
            {value ? categoryLabel(value) : 'All'}
          </button>
        ))}
        <select
          aria-label="Filter by tutor"
          value={tutorId ?? ''}
          onChange={(event) => {
            dispatch(tutorChanged(event.target.value || null));
            setPage(0);
          }}
          className="ml-auto h-8 rounded-lg border border-[var(--rt-border)] bg-[var(--rt-surface)] px-2 text-[13px]"
        >
          <option value="">All tutors</option>
          {tutors.map((tutor) => (
            <option key={tutor.id} value={tutor.id}>
              {tutorName(tutor)}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by subject"
          value={subjectId ?? ''}
          onChange={(event) => {
            dispatch(subjectChanged(event.target.value || null));
            setPage(0);
          }}
          className="h-8 rounded-lg border border-[var(--rt-border)] bg-[var(--rt-surface)] px-2 text-[13px]"
        >
          <option value="">All subjects</option>
          {subjectOptions.map((subject) => (
            <option key={subject.id} value={subject.id}>
              {subject.name} · {subject.className}
            </option>
          ))}
        </select>
      </div>

      {error ? <RTNotice tone="error">{error}</RTNotice> : null}

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: CONTENT_PAGE_SIZE }, (_, index) => (
            <RTSkeleton key={index} className="h-56 rounded-2xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rt-card">
          <RTEmptyState
            title="No lessons match"
            description="Try a different topic, or clear the tutor and category filters."
          />
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {items.map((lesson) => (
            <li key={lesson.id}>
              <Link
                href={`/content/${lesson.id}`}
                className="rt-card flex h-full flex-col overflow-hidden transition hover:border-[var(--rt-accent-active)]"
              >
                {/*
                  Lessons are often filmed portrait. The thumbnail is absolutely
                  positioned so its intrinsic height cannot stretch the 16:9
                  box — as a flex item it would, and the grid rows would
                  jump about.
                */}
                <span className="relative block aspect-video overflow-hidden bg-[var(--rt-surface-element)]">
                  {lesson.thumbnailUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={lesson.thumbnailUrl}
                      alt=""
                      className="absolute inset-0 size-full object-cover"
                    />
                  ) : (
                    <span
                      aria-hidden
                      className="absolute inset-0 flex items-center justify-center text-[var(--rt-text-secondary)] opacity-50"
                    >
                      <Play size={28} strokeWidth={1.6} />
                    </span>
                  )}
                  <span className="rt-numeric absolute right-2 bottom-2 rounded bg-black/70 px-1.5 py-0.5 text-[11px] font-semibold text-white">
                    {formatDuration(lesson.durationSecs)}
                  </span>
                </span>

                <span className="flex flex-1 flex-col gap-1 p-4">
                  <span className="text-[12px] font-semibold tracking-wide text-[var(--rt-accent-active)] uppercase">
                    {categoryLabel(lesson.category)}
                  </span>
                  <span className="line-clamp-2 font-bold">
                    {lesson.topic}
                    <span className="text-[var(--rt-muted)]">
                      {' '}
                      · part {lesson.partNumber}
                    </span>
                  </span>
                  <span className="rt-numeric mt-auto pt-2 text-[12px] text-[var(--rt-muted)]">
                    {pluralise(lesson.viewCount, 'view')} ·{' '}
                    {pluralise(lesson.likeCount, 'like')} ·{' '}
                    {formatRelative(lesson.createdAt)}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <RTPagination
        label="Lessons"
        page={page}
        pageCount={pageCount}
        onChange={setPage}
        disabled={isLoading}
      />
    </>
  );
}
