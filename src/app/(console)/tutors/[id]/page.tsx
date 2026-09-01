'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { RTAvatar } from '@/components/RTAvatar';
import { RTDataTable } from '@/components/RTDataTable';
import { RTEmptyState } from '@/components/RTEmptyState';
import { RTNotice } from '@/components/RTNotice';
import { RTPagination } from '@/components/RTPagination';
import { RTSkeleton } from '@/components/RTSkeleton';
import { RTStatTile } from '@/components/RTStatTile';
import type { ContentCategory, Subject } from '@/gql/type';
import { fetchTutor, fetchTutorContent } from '@/lib/features/action';
import {
  selectTutors,
  selectionCleared,
} from '@/lib/features/slices/tutorsSlice';
import {
  CONTENT_CATEGORIES,
  categoryLabel,
  formatDate,
  formatDuration,
  formatMoney,
  formatNumber,
  formatRelative,
  pluralise,
  schoolName,
  tutorName,
} from '@/lib/features/utils/format';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';

const CONTENT_PAGE = 5;

export default function TutorDetailPage() {
  const dispatch = useAppDispatch();
  const params = useParams<{ id: string }>();
  const tutorId = params.id;
  const {
    selected,
    isLoadingSelected,
    selectedError,
    selectedContent,
    isLoadingSelectedContent,
  } = useAppSelector(selectTutors);
  const [category, setCategory] = useState<ContentCategory | null>(null);
  const [subjectId, setSubjectId] = useState<string | null>(null);
  // Zero-based, so it multiplies straight into the offset. Both filters reset
  // it: page 4 of everything is rarely page 4 of one subject.
  const [page, setPage] = useState(0);

  useEffect(() => {
    void dispatch(fetchTutor({ id: tutorId }));
    return () => {
      dispatch(selectionCleared());
    };
  }, [dispatch, tutorId]);

  useEffect(() => {
    void dispatch(
      fetchTutorContent({
        tutorId,
        limit: CONTENT_PAGE,
        offset: page * CONTENT_PAGE,
        ...(category ? { category } : {}),
        ...(subjectId ? { subjectId } : {}),
      }),
    );
  }, [dispatch, tutorId, category, subjectId, page]);

  if (selectedError) {
    return (
      <>
        <RTNotice tone="error">{selectedError}</RTNotice>
        <Link
          href="/tutors"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--rt-accent-active)] hover:underline"
        >
          <ArrowLeft size={16} aria-hidden />
          Back to teachers
        </Link>
      </>
    );
  }

  if (isLoadingSelected || !selected) {
    return (
      <div className="flex flex-col gap-4">
        <RTSkeleton className="h-6 w-32" />
        <RTSkeleton className="h-28 rounded-2xl" />
        <RTSkeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  // `total` is the count under the current filters, so the pager shrinks with
  // them. At least one page, so an empty result never reads "of 0".
  const totalPages = selectedContent
    ? Math.max(Math.ceil(selectedContent.total / CONTENT_PAGE), 1)
    : 1;

  return (
    <>
      <Link
        href="/tutors"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-[var(--rt-muted)] transition hover:text-[var(--rt-text)]"
      >
        <ArrowLeft size={16} aria-hidden />
        All teachers
      </Link>

      <section className="rt-card flex flex-wrap items-center gap-5 p-6">
        <RTAvatar
          firstName={selected.firstName}
          lastName={selected.lastName}
          headshotUrl={selected.headshotUrl}
          size={72}
        />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h1 className="text-2xl font-extrabold tracking-tight">
            {tutorName(selected)}
          </h1>
          <p className="text-sm text-[var(--rt-muted)]">
            {schoolName(selected)} · {selected.className}
          </p>
          <p className="rt-numeric text-[13px] text-[var(--rt-muted)]">
            {selected.phoneNumber} · {selected.email}
          </p>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <RTStatTile
          label="Subjects"
          value={formatNumber(selected.subjectCount)}
        />
        <RTStatTile
          label="Lessons published"
          value={formatNumber(selected.videoCount)}
        />
        <RTStatTile
          label="Subscriptions"
          value={formatNumber(selected.subscriberCount)}
          detail="Counted per subject and category"
        />
      </section>

      <RTDataTable<Subject>
        label="Subjects and pricing"
        rows={selected.subjects}
        rowKey={(subject) => subject.id}
        minWidth="44rem"
        toolbar={<h2 className="text-base font-bold">Subjects and pricing</h2>}
        columns={[
          {
            key: 'name',
            header: 'Subject',
            cell: (subject) => (
              <>
                <span className="font-bold">{subject.name}</span>
                {subject.slogan ? (
                  <span className="block text-[12px] text-muted-foreground">
                    {subject.slogan}
                  </span>
                ) : null}
              </>
            ),
          },
          {
            key: 'class',
            header: 'Class',
            className: 'text-muted-foreground',
            cell: (subject) => subject.className,
          },
          {
            key: 'topicShort',
            header: 'Topic Shorts',
            align: 'end',
            className: 'rt-numeric',
            cell: (subject) => formatMoney(subject.topicShortPrice),
          },
          {
            key: 'paper',
            header: 'Past paper',
            align: 'end',
            className: 'rt-numeric',
            cell: (subject) => formatMoney(subject.pastPaperPrice),
          },
          {
            key: 'live',
            header: 'Live',
            align: 'end',
            className: 'rt-numeric',
            cell: (subject) => formatMoney(subject.livePrice),
          },
          {
            key: 'subscribers',
            header: 'Subscribers',
            align: 'end',
            className: 'rt-numeric font-bold',
            cell: (subject) => formatNumber(subject.subscriberCount),
          },
          {
            key: 'updated',
            header: 'Updated',
            align: 'end',
            className: 'text-muted-foreground',
            cell: (subject) => formatDate(subject.updatedAt),
          },
        ]}
        empty={{
          title: 'No subjects yet',
          description: 'This teacher has not put a subject on sale.',
        }}
      />

      <section className="rt-card overflow-hidden" aria-label="Lessons">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--rt-border)] px-5 py-4">
          <h2 className="text-base font-bold">
            Lessons
            {selectedContent ? (
              <span className="rt-numeric ml-2 text-sm font-semibold text-[var(--rt-muted)]">
                {formatNumber(selectedContent.total)}
              </span>
            ) : null}
          </h2>

          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Filter by subject"
              value={subjectId ?? ''}
              onChange={(event) => {
                setSubjectId(event.target.value || null);
                setPage(0);
              }}
              className="h-8 rounded-lg border border-[var(--rt-border)] bg-[var(--rt-surface)] px-2 text-[13px]"
            >
              <option value="">All subjects</option>
              {selected.subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by category"
              value={category ?? ''}
              onChange={(event) => {
                setCategory(
                  (event.target.value || null) as ContentCategory | null,
                );
                setPage(0);
              }}
              className="h-8 rounded-lg border border-[var(--rt-border)] bg-[var(--rt-surface)] px-2 text-[13px]"
            >
              <option value="">All categories</option>
              {CONTENT_CATEGORIES.map((value) => (
                <option key={value} value={value}>
                  {categoryLabel(value)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isLoadingSelectedContent ? (
          <div className="flex flex-col gap-3 p-5">
            {Array.from({ length: CONTENT_PAGE }, (_, index) => (
              <RTSkeleton key={index} className="h-12" />
            ))}
          </div>
        ) : !selectedContent || selectedContent.items.length === 0 ? (
          <RTEmptyState
            title="No lessons match"
            description="Try clearing the subject or category filter."
          />
        ) : (
          <ul className="divide-y divide-[var(--rt-border)]">
            {selectedContent.items.map((lesson) => (
              <li key={lesson.id}>
                <Link
                  href={`/content/${lesson.id}`}
                  className="flex flex-wrap items-center gap-3 px-5 py-3.5 transition hover:bg-[var(--rt-surface-element)]"
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-sm font-semibold">
                      {lesson.topic}{' '}
                      <span className="text-[var(--rt-muted)]">
                        · part {lesson.partNumber}
                      </span>
                    </span>
                    <span className="text-[12px] text-[var(--rt-muted)]">
                      {categoryLabel(lesson.category)} ·{' '}
                      {formatDuration(lesson.durationSecs)} ·{' '}
                      {formatRelative(lesson.createdAt)}
                    </span>
                  </span>
                  <span className="rt-numeric text-[12px] text-[var(--rt-muted)]">
                    {pluralise(lesson.viewCount, 'view')} ·{' '}
                    {pluralise(lesson.likeCount, 'like')}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {/*
          The pager sits outside the loading branch: while the next page is
          being fetched the rows are skeletons, but the count has already moved
          on, which is what says the click registered.
        */}
        <RTPagination
          label="Lessons"
          page={page}
          pageCount={totalPages}
          onChange={setPage}
          disabled={isLoadingSelectedContent}
          className="border-t border-[var(--rt-border)] px-5 py-3"
        />
      </section>
    </>
  );
}
