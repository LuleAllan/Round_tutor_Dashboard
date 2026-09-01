'use client';

import { RefreshCw, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

import { RTButton } from '@/components/RTButton';
import {
  RTDataTable,
  RTTableCount,
  type RTColumn,
} from '@/components/RTDataTable';
import { RTModal } from '@/components/RTModal';
import { RTNotice } from '@/components/RTNotice';
import { RTPageHeader } from '@/components/RTPageHeader';
import { RTPagination } from '@/components/RTPagination';
import { Badge } from '@/components/ui/badge';
import type { LiveClass, LiveProvider } from '@/gql/type';
import { deleteLiveSession, fetchLiveClasses } from '@/lib/features/action';
import {
  LIVE_CLASS_PAGE_SIZE,
  selectLiveClasses,
} from '@/lib/features/slices/liveClassesSlice';
import {
  formatDateTime,
  pluralise,
  toDate,
  tutorName,
} from '@/lib/features/utils/format';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';

const PROVIDER_LABELS: Record<LiveProvider, string> = {
  GOOGLE_MEET: 'Google Meet',
  ZOOM: 'Zoom',
  YOUTUBE: 'YouTube',
};

/** The API drops a class once it ends, so one that has started is on now. */
const hasStarted = (liveClass: LiveClass) =>
  (toDate(liveClass.startsAt)?.getTime() ?? Infinity) <= Date.now();

export default function LiveClassesPage() {
  const dispatch = useAppDispatch();
  const { items, total, isLoading, error } = useAppSelector(selectLiveClasses);
  const [page, setPage] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);

  const [deleting, setDeleting] = useState<LiveClass | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const load = useCallback(
    (pageIndex: number) =>
      dispatch(
        fetchLiveClasses({
          limit: LIVE_CLASS_PAGE_SIZE,
          offset: pageIndex * LIVE_CLASS_PAGE_SIZE,
        }),
      ),
    [dispatch],
  );

  useEffect(() => {
    void load(page);
  }, [load, page]);

  const handleDelete = async () => {
    if (!deleting) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await dispatch(deleteLiveSession(deleting.id)).unwrap();
      setNotice(`“${deleting.topic}” was deleted.`);
      setDeleting(null);
      // Deleting the last row of a page would otherwise leave it empty.
      if (items.length === 1 && page > 0) setPage(page - 1);
      else void load(page);
    } catch (message) {
      setDeleteError(
        typeof message === 'string'
          ? message
          : 'Unable to delete this live class.',
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const pageCount = Math.ceil(total / LIVE_CLASS_PAGE_SIZE);

  const columns: RTColumn<LiveClass>[] = [
    {
      key: 'topic',
      header: 'Class',
      cell: (liveClass) => (
        <span className="flex max-w-xs flex-col gap-0.5">
          <span className="truncate font-bold" title={liveClass.topic}>
            {liveClass.topic}
          </span>
          <span className="truncate text-[12px] text-muted-foreground">
            {liveClass.subject.name} · {liveClass.subject.className}
          </span>
          {liveClass.description ? (
            <span
              className="truncate text-[12px] text-muted-foreground"
              title={liveClass.description}
            >
              {liveClass.description}
            </span>
          ) : null}
        </span>
      ),
    },
    {
      key: 'tutor',
      header: 'Teacher',
      cell: (liveClass) => (
        <span className="flex flex-col gap-0.5">
          <Link
            href={`/tutors/${liveClass.tutor.id}`}
            className="font-semibold hover:underline"
          >
            {tutorName(liveClass.tutor)}
          </Link>
          <span className="text-[12px] text-muted-foreground">
            {liveClass.tutor.schoolName ?? 'No school'}
          </span>
        </span>
      ),
    },
    {
      key: 'time',
      header: 'Time',
      className: 'rt-numeric',
      cell: (liveClass) => (
        <span className="flex flex-col items-start gap-0.5">
          <span>{formatDateTime(liveClass.startsAt)}</span>
          <span className="text-[12px] text-muted-foreground">
            to {formatDateTime(liveClass.endsAt)}
          </span>
          {hasStarted(liveClass) ? (
            <Badge className="bg-(--rt-tint-mint) font-bold text-(--rt-ink-mint)">
              Live now
            </Badge>
          ) : null}
        </span>
      ),
    },
    {
      key: 'provider',
      header: 'Held on',
      cell: (liveClass) =>
        liveClass.provider ? (
          <Badge variant="secondary">
            {PROVIDER_LABELS[liveClass.provider]}
          </Badge>
        ) : (
          <span className="text-muted-foreground">No link yet</span>
        ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'end' as const,
      cell: (liveClass) => (
        <RTButton
          variant="danger"
          size="sm"
          aria-label={`Delete ${liveClass.topic}`}
          onClick={() => {
            setDeleteError(null);
            setDeleting(liveClass);
          }}
        >
          <Trash2 size={14} aria-hidden />
          Delete
        </RTButton>
      ),
    },
  ];

  return (
    <>
      <RTPageHeader
        title="Live classes"
        description="Every teacher’s live classes that are on now or coming up, soonest first."
        actions={
          <RTButton
            variant="secondary"
            size="sm"
            loading={isLoading}
            onClick={() => void load(page)}
          >
            {isLoading ? null : <RefreshCw size={14} aria-hidden />}
            Refresh
          </RTButton>
        }
      />

      {error ? <RTNotice tone="error">{error}</RTNotice> : null}
      {notice ? (
        <RTNotice
          tone="success"
          action={
            <RTButton variant="ghost" size="sm" onClick={() => setNotice(null)}>
              Dismiss
            </RTButton>
          }
        >
          {notice}
        </RTNotice>
      ) : null}

      <RTDataTable<LiveClass>
        label="Live classes"
        rows={items}
        rowKey={(liveClass) => liveClass.id}
        isLoading={isLoading}
        columns={columns}
        toolbar={
          <RTTableCount>
            {isLoading && !items.length
              ? 'Loading…'
              : pluralise(total, 'live class', 'live classes')}
          </RTTableCount>
        }
        empty={{
          title: 'No live classes scheduled',
          description: 'Classes appear here once a teacher schedules one.',
        }}
        footer={
          pageCount > 1 ? (
            <RTPagination
              page={page}
              pageCount={pageCount}
              onChange={setPage}
              disabled={isLoading}
              label="live classes"
            />
          ) : null
        }
      />

      <RTModal
        open={Boolean(deleting)}
        title="Delete this live class?"
        onClose={() => setDeleting(null)}
      >
        {deleting ? (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-muted-foreground">
              <span className="font-bold text-foreground">
                {deleting.topic}
              </span>{' '}
              by {tutorName(deleting.tutor)}, {formatDateTime(deleting.startsAt)}
              , will be removed from the teacher and student apps. This cannot
              be undone.
            </p>
            <p className="text-sm text-muted-foreground">
              The teacher and the students subscribed to this subject’s live
              classes get a notification that it was cancelled.
              {hasStarted(deleting)
                ? ' The class has already started, and deleting it here does not end the call.'
                : ''}
            </p>

            {deleteError ? (
              <RTNotice tone="error">{deleteError}</RTNotice>
            ) : null}

            <div className="flex justify-end gap-2">
              <RTButton variant="secondary" onClick={() => setDeleting(null)}>
                Cancel
              </RTButton>
              <RTButton
                variant="danger"
                loading={isDeleting}
                onClick={handleDelete}
              >
                Delete live class
              </RTButton>
            </div>
          </div>
        ) : null}
      </RTModal>
    </>
  );
}
