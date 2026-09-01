'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { RTButton } from '@/components/RTButton';
import { RTModal } from '@/components/RTModal';
import { RTNotice } from '@/components/RTNotice';
import { RTSkeleton } from '@/components/RTSkeleton';
import {
  createPlaybackUrl,
  deleteLesson,
  fetchContent,
} from '@/lib/features/action';
import {
  deleteErrorCleared,
  playbackCleared,
  selectContent,
} from '@/lib/features/slices/contentSlice';
import {
  categoryLabel,
  formatDateTime,
  formatDuration,
  formatNumber,
  toDate,
} from '@/lib/features/utils/format';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';

/**
 * Cloudflare Stream's iframe defaults to `preload=metadata`, which fetches just
 * enough to size the player. `auto` lets it buffer ahead while the admin reads
 * the page, so the first press of play starts the video rather than a download.
 */
function playerSrc(watchUrl: string) {
  const url = new URL(watchUrl);
  url.searchParams.set('preload', 'auto');
  return url.toString();
}

/** The expiry is only ever an hour out, so the date would be noise. */
function expiryTime(value: string) {
  const date = toDate(value);
  if (!date) return null;
  return date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * These IDs exist to be pasted somewhere else — into Cloudflare's dashboard, a
 * support thread, a database console. Copying is the whole interaction, so the
 * value is the button rather than sitting beside one.
 */
function RTCopyValue({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span className="text-[11px] font-semibold tracking-wide text-(--rt-muted) uppercase">
        {label}
      </span>
      <button
        type="button"
        onClick={() => {
          void navigator.clipboard
            ?.writeText(value)
            .then(() => setCopied(true))
            .catch(() => undefined);
        }}
        aria-label={`Copy ${label}`}
        className="group flex items-center gap-2 rounded-lg border border-rt-border bg-(--rt-bg) px-2.5 py-1.5 text-left transition hover:border-rt-active/50 hover:bg-rt-element"
      >
        <span className="rt-numeric min-w-0 flex-1 truncate text-[13px]">
          {value}
        </span>
        <span
          className={`shrink-0 text-[11px] font-bold tracking-wide uppercase transition ${
            copied
              ? 'text-rt-success'
              : 'text-(--rt-muted) opacity-0 group-hover:opacity-100'
          }`}
        >
          {copied ? 'Copied' : 'Copy'}
        </span>
      </button>
    </div>
  );
}

export default function ContentDetailPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const contentId = params.id;
  const {
    selected,
    isLoadingSelected,
    selectedError,
    playback,
    isPreparingPlayback,
    playbackError,
    isDeleting,
    deleteError,
  } = useAppSelector(selectContent);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  // Tutors film on their phones, so a lesson is as likely to be portrait as
  // landscape and the API does not say which. The thumbnail is a frame of the
  // video, so measuring it gives the shape the stage should take. Until it
  // loads, 16:9 keeps the layout from jumping.
  const thumbnailUrl = selected?.thumbnailUrl ?? null;
  // Kept with the URL it was measured from, so moving to another lesson falls
  // back to 16:9 by derivation rather than by resetting state in an effect.
  const [measured, setMeasured] = useState<{
    url: string;
    ratio: number;
  } | null>(null);
  const frameRatio = measured?.url === thumbnailUrl ? measured.ratio : null;

  useEffect(() => {
    if (!thumbnailUrl) return;

    const probe = new window.Image();
    probe.onload = () => {
      if (probe.naturalHeight > 0) {
        setMeasured({
          url: thumbnailUrl,
          ratio: probe.naturalWidth / probe.naturalHeight,
        });
      }
    };
    probe.src = thumbnailUrl;
    return () => {
      probe.onload = null;
    };
  }, [thumbnailUrl]);

  // The signed link is minted alongside the lesson rather than on a click, so
  // the player is mounted and buffered by the time the page settles — pressing
  // play starts the video instead of starting a round trip.
  useEffect(() => {
    void dispatch(fetchContent({ id: contentId }));
    void dispatch(createPlaybackUrl(contentId));
    return () => {
      dispatch(playbackCleared());
      dispatch(deleteErrorCleared());
    };
  }, [dispatch, contentId]);

  // The lesson is gone, so there is nothing left on this route to return to.
  const handleDelete = async () => {
    const result = await dispatch(deleteLesson(contentId));
    if (deleteLesson.fulfilled.match(result)) {
      setConfirmingDelete(false);
      router.replace('/content');
    }
  };

  if (selectedError) {
    return (
      <>
        <RTNotice tone="error">{selectedError}</RTNotice>
        <Link
          href="/content"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-rt-active hover:underline"
        >
          <ArrowLeft size={16} aria-hidden />
          Back to lessons
        </Link>
      </>
    );
  }

  if (isLoadingSelected || !selected) {
    return (
      <div className="flex flex-col gap-4">
        <RTSkeleton className="h-6 w-32" />
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_21rem]">
          <RTSkeleton className="h-[clamp(18rem,58vh,32rem)] rounded-2xl" />
          <RTSkeleton className="h-64 rounded-2xl" />
        </div>
      </div>
    );
  }

  const likeRate =
    selected.viewCount > 0 ? selected.likeCount / selected.viewCount : null;
  const expiresAt = playback ? expiryTime(playback.expiresAt) : null;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/content"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-(--rt-muted) transition hover:text-rt-text"
        >
          <ArrowLeft size={16} aria-hidden />
          All lessons
        </Link>
        {/*
          Rare and destructive, so it sits at the page's edge rather than in a
          card of its own — the consequences are spelled out in the dialog,
          which is where someone is actually deciding.
        */}
        <RTButton
          variant="danger"
          size="sm"
          onClick={() => setConfirmingDelete(true)}
        >
          Delete lesson
        </RTButton>
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="flex min-w-0 flex-col gap-4">
          <section className="rt-card overflow-hidden">
            {/*
              A screening room rather than a letterbox: the stage keeps one
              height whatever the lesson's shape, and the frame's own colours
              bleed out behind it to fill the width a portrait video cannot.
            */}
            <div className="relative flex h-[clamp(18rem,58vh,32rem)] items-center justify-center overflow-hidden bg-[#0b0e10]">
              {selected.thumbnailUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={selected.thumbnailUrl}
                  alt=""
                  aria-hidden
                  className="absolute inset-0 size-full scale-125 object-cover opacity-45 blur-3xl"
                />
              ) : null}

              <div
                className="relative h-full max-w-full"
                style={{ aspectRatio: frameRatio ?? 16 / 9 }}
              >
                {playback ? (
                  <iframe
                    src={playerSrc(playback.watchUrl)}
                    title={selected.topic}
                    allow="accelerometer; gyroscope; encrypted-media; picture-in-picture;"
                    allowFullScreen
                    className="absolute inset-0 size-full border-0"
                  />
                ) : (
                  <>
                    {selected.thumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={selected.thumbnailUrl}
                        alt=""
                        className="absolute inset-0 size-full object-cover opacity-70"
                      />
                    ) : null}
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/30">
                      {playbackError ? (
                        // Minting the link failed, so a retry is the only way
                        // forward — otherwise the stage sits on a still frame
                        // that never plays.
                        <RTButton
                          loading={isPreparingPlayback}
                          onClick={() => dispatch(createPlaybackUrl(selected.id))}
                        >
                          Try again
                        </RTButton>
                      ) : (
                        <>
                          <span
                            aria-hidden
                            className="size-6 animate-spin rounded-full border-2 border-white/70 border-t-transparent motion-reduce:animate-none"
                          />
                          <span className="text-[12px] text-white/75">
                            Preparing playback…
                          </span>
                        </>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/*
              The strip under the stage carries only what belongs to this
              viewing session — how long the lesson runs, and how long the
              signed link stays good.
            */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-rt-border px-4 py-3 text-[12px] text-(--rt-muted)">
              <span className="rt-numeric font-semibold text-rt-text">
                {formatDuration(selected.durationSecs)}
              </span>
              <span aria-hidden>·</span>
              <span>Admin access, no subscription needed</span>
              {expiresAt ? (
                <>
                  <span aria-hidden>·</span>
                  <span>Link good until {expiresAt}</span>
                </>
              ) : null}
            </div>
          </section>

          {playbackError ? (
            <RTNotice tone="error">{playbackError}</RTNotice>
          ) : null}
        </div>

        <aside className="rt-card flex flex-col gap-5 p-5">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 text-[11px] font-bold tracking-wide uppercase">
              <span className="text-rt-active">
                {categoryLabel(selected.category)}
              </span>
              <span className="text-rt-border" aria-hidden>
                /
              </span>
              <span className="rt-numeric text-(--rt-muted)">
                Part {selected.partNumber}
              </span>
            </div>
            <h1 className="text-2xl leading-tight font-extrabold tracking-tight text-balance">
              {selected.topic}
            </h1>
            <p className="text-sm leading-relaxed text-(--rt-muted)">
              {selected.description || 'No description written.'}
            </p>
          </div>

          {/*
            Views and likes only mean something against each other — a hundred
            likes is a triumph on two hundred views and a warning on fifty
            thousand. The ratio is the editorial signal, so it gets the bar.
          */}
          <div className="flex flex-col gap-3 border-t border-rt-border pt-5">
            <div className="grid grid-cols-2 gap-3">
              {[
                ['Views', selected.viewCount],
                ['Likes', selected.likeCount],
              ].map(([label, count]) => (
                <div key={label as string} className="flex flex-col gap-0.5">
                  <span className="rt-numeric text-3xl font-extrabold tracking-tight">
                    {formatNumber(count as number)}
                  </span>
                  <span className="text-[11px] font-semibold tracking-wide text-(--rt-muted) uppercase">
                    {label as string}
                  </span>
                </div>
              ))}
            </div>

            {likeRate !== null ? (
              <div className="flex flex-col gap-1.5">
                <div
                  className="h-1.5 overflow-hidden rounded-full bg-rt-element"
                  role="img"
                  aria-label={`${Math.round(likeRate * 100)} percent of viewers liked this lesson`}
                >
                  <div
                    className="h-full rounded-full bg-rt-active"
                    style={{ width: `${Math.min(likeRate * 100, 100)}%` }}
                  />
                </div>
                <span className="text-[12px] text-(--rt-muted)">
                  <span className="rt-numeric font-bold text-rt-text">
                    {(likeRate * 100).toFixed(1)}%
                  </span>{' '}
                  of viewers liked it
                </span>
              </div>
            ) : (
              <span className="text-[12px] text-(--rt-muted)">
                No views yet, so there is no like rate to show.
              </span>
            )}
          </div>

          <dl className="flex flex-col gap-2.5 border-t border-rt-border pt-5 text-[13px]">
            {[
              ['Published', formatDateTime(selected.createdAt)],
              ['Last edited', formatDateTime(selected.updatedAt)],
            ].map(([label, value]) => (
              <div key={label} className="flex items-baseline justify-between gap-3">
                <dt className="text-(--rt-muted)">{label}</dt>
                <dd className="rt-numeric text-right font-semibold">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-col gap-3 border-t border-rt-border pt-5">
            <h2 className="text-[11px] font-bold tracking-wide text-(--rt-muted) uppercase">
              Provenance
            </h2>
            <RTCopyValue label="Lesson ID" value={selected.id} />
            <RTCopyValue label="Stream UID" value={selected.streamUid} />
            <RTCopyValue label="Subject ID" value={selected.subjectId} />
          </div>
        </aside>
      </div>

      {deleteError && !confirmingDelete ? (
        <RTNotice tone="error">{deleteError}</RTNotice>
      ) : null}

      <RTModal
        open={confirmingDelete}
        title="Delete this lesson?"
        onClose={() => setConfirmingDelete(false)}
      >
        <div className="flex flex-col gap-4">
          <p className="text-sm text-(--rt-muted)">
            <span className="font-bold text-rt-text">{selected.topic}</span> ·
            part {selected.partNumber} will be removed for good, along with its{' '}
            <span className="rt-numeric font-bold text-rt-text">
              {formatNumber(selected.viewCount)}
            </span>{' '}
            views,{' '}
            <span className="rt-numeric font-bold text-rt-text">
              {formatNumber(selected.likeCount)}
            </span>{' '}
            likes, and every feedback thread on it. The video is deleted from
            storage too, so this cannot be undone. Students who paid for the
            subject keep their subscription — they simply lose this lesson.
          </p>

          {deleteError ? <RTNotice tone="error">{deleteError}</RTNotice> : null}

          <div className="flex justify-end gap-2">
            <RTButton
              variant="secondary"
              onClick={() => setConfirmingDelete(false)}
            >
              Cancel
            </RTButton>
            <RTButton
              variant="danger"
              loading={isDeleting}
              onClick={handleDelete}
            >
              Delete for good
            </RTButton>
          </div>
        </div>
      </RTModal>
    </>
  );
}
