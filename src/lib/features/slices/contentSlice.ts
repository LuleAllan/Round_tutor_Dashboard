import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

import type {
  ContentCategory,
  PostContent,
  VideoPlaybackPayload,
} from '@/gql/type';
import {
  createPlaybackUrl,
  deleteLesson,
  fetchContent,
  fetchContentFeed,
} from '@/lib/features/action';
import { toDate } from '@/lib/features/utils/format';
import type { RootState } from '@/lib/store';

// Two full rows of the lessons grid at its widest. Keep it a multiple of that
// widest column count, or the last row of a page goes ragged.
export const CONTENT_PAGE_SIZE = 10;

/**
 * What the dashboard pulls for its engagement tiles and its publishing trend.
 * Deliberately not the lessons page size: the tiles sum views and likes over
 * whatever is loaded, so tying them to a page size chosen for the grid would
 * quietly shrink them every time that grid was retuned. It is sized to cover
 * `LESSON_TREND_WEEKS` of publishing rather than to fill a row.
 */
export const CONTENT_DASHBOARD_SAMPLE = 60;

/** How far back the dashboard's publishing trend looks, current week included. */
export const LESSON_TREND_WEEKS = 8;

type ContentState = {
  items: PostContent[];
  total: number;
  search: string;
  category: ContentCategory | null;
  tutorId: string | null;
  subjectId: string | null;
  isLoading: boolean;
  error: string | null;
  selected: PostContent | null;
  isLoadingSelected: boolean;
  selectedError: string | null;
  playback: VideoPlaybackPayload | null;
  isPreparingPlayback: boolean;
  playbackError: string | null;
  isDeleting: boolean;
  deleteError: string | null;
};

const initialState: ContentState = {
  items: [],
  total: 0,
  search: '',
  category: null,
  tutorId: null,
  subjectId: null,
  isLoading: false,
  error: null,
  selected: null,
  isLoadingSelected: false,
  selectedError: null,
  playback: null,
  isPreparingPlayback: false,
  playbackError: null,
  isDeleting: false,
  deleteError: null,
};

const contentSlice = createSlice({
  name: 'contentSlice',
  initialState,
  reducers: {
    searchChanged: (state, action: PayloadAction<string>) => {
      state.search = action.payload;
    },
    categoryChanged: (state, action: PayloadAction<ContentCategory | null>) => {
      state.category = action.payload;
    },
    tutorChanged: (state, action: PayloadAction<string | null>) => {
      state.tutorId = action.payload;
      // A subject belongs to one teacher, so a subject chosen under the old
      // one would filter the feed down to nothing. Cleared here rather than in
      // the screen, so no caller can forget to.
      state.subjectId = null;
    },
    subjectChanged: (state, action: PayloadAction<string | null>) => {
      state.subjectId = action.payload;
    },
    playbackCleared: (state) => {
      state.playback = null;
      state.playbackError = null;
    },
    deleteErrorCleared: (state) => {
      state.deleteError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchContentFeed.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchContentFeed.fulfilled, (state, action) => {
        state.isLoading = false;
        // The feed is paged rather than grown, so a page replaces the one
        // before it instead of being appended to it. Which page that is lives
        // in the screen, alongside the search and filter that decide it.
        state.items = action.payload.page.items;
        state.total = action.payload.page.total;
      })
      .addCase(fetchContentFeed.rejected, (state, action) => {
        state.isLoading = false;
        state.error =
          (action.payload as string | null) ??
          action.error.message ??
          'Unable to load lessons.';
      })
      .addCase(fetchContent.pending, (state) => {
        state.isLoadingSelected = true;
        state.selectedError = null;
        state.playback = null;
      })
      .addCase(fetchContent.fulfilled, (state, action) => {
        state.isLoadingSelected = false;
        state.selected = action.payload;
      })
      .addCase(fetchContent.rejected, (state, action) => {
        state.isLoadingSelected = false;
        state.selectedError =
          (action.payload as string | null) ??
          action.error.message ??
          'Unable to load this lesson.';
      })
      .addCase(createPlaybackUrl.pending, (state) => {
        state.isPreparingPlayback = true;
        state.playbackError = null;
      })
      .addCase(createPlaybackUrl.fulfilled, (state, action) => {
        state.isPreparingPlayback = false;
        state.playback = action.payload;
      })
      .addCase(deleteLesson.pending, (state) => {
        state.isDeleting = true;
        state.deleteError = null;
      })
      .addCase(deleteLesson.fulfilled, (state, action) => {
        state.isDeleting = false;
        // Dropped from the loaded page too, so returning to the list does not
        // show a row whose lesson no longer exists. `total` follows it, or the
        // pager would keep counting it.
        const remaining = state.items.filter(
          (item) => item.id !== action.payload.id,
        );
        state.total -= state.items.length - remaining.length;
        state.items = remaining;
        state.selected = null;
        state.playback = null;
      })
      .addCase(deleteLesson.rejected, (state, action) => {
        state.isDeleting = false;
        state.deleteError =
          (action.payload as string | null) ??
          action.error.message ??
          'Unable to delete this lesson.';
      })
      .addCase(createPlaybackUrl.rejected, (state, action) => {
        state.isPreparingPlayback = false;
        state.playbackError =
          (action.payload as string | null) ??
          action.error.message ??
          'Unable to open this lesson.';
      });
  },
});

export const {
  searchChanged,
  categoryChanged,
  tutorChanged,
  subjectChanged,
  playbackCleared,
  deleteErrorCleared,
} = contentSlice.actions;
export const contentReducer = contentSlice.reducer;

export const selectContent = (state: RootState) => state.content;

/**
 * Views and likes across the loaded page, for the dashboard tiles. The
 * dashboard fetches its own sample on mount, so this is the newest
 * `CONTENT_DASHBOARD_SAMPLE` lessons unless the lessons page has since paged
 * over the top of them — the tile names the count it is summing, so a smaller
 * sample reads as a smaller sample rather than as fewer views.
 */
export const selectContentEngagement = (state: RootState) =>
  state.content.items.reduce(
    (totals, item) => ({
      views: totals.views + item.viewCount,
      likes: totals.likes + item.likeCount,
    }),
    { views: 0, likes: 0 },
  );

/** Monday 00:00 local time for the week `value` falls in. */
function startOfWeek(value: Date): Date {
  const start = new Date(value);
  start.setHours(0, 0, 0, 0);
  // getDay() calls Sunday 0; a Monday-start week puts Sunday last.
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  return start;
}

/** Whole weeks, moved by date rather than by milliseconds, so a DST change
 * cannot slide a bucket boundary onto the wrong day. */
function shiftWeeks(from: Date, weeks: number): Date {
  const next = new Date(from);
  next.setDate(next.getDate() + weeks * 7);
  return next;
}

export type LessonWeek = {
  label: string;
  caption: string;
  value: number;
  /** `value` split by what kind of lesson it was. */
  byCategory: Record<ContentCategory, number>;
  inProgress: boolean;
};

/**
 * Lessons published per week, for the dashboard's trend chart.
 *
 * The API has no aggregate-over-time query, so this counts `createdAt` on the
 * sample the dashboard already holds. That sample is the newest N lessons, so
 * the week it runs out in is only partly covered — counting it would draw a dip
 * that belongs to the page size, not to publishing. When there is more feed
 * behind the sample that first week is dropped rather than shown short, which
 * can leave fewer than `LESSON_TREND_WEEKS` points, or none at all if the
 * sample does not even cover a full week.
 */
export const selectLessonsPerWeek = (state: RootState): LessonWeek[] => {
  const dated = state.content.items
    .map((item) => ({ date: toDate(item.createdAt), category: item.category }))
    .filter(
      (item): item is { date: Date; category: ContentCategory } =>
        item.date !== null,
    );
  const dates = dated
    .map((item) => item.date)
    .sort((a, b) => a.getTime() - b.getTime());

  if (!dates.length) return [];

  const currentWeek = startOfWeek(new Date());
  const truncated = state.content.items.length < state.content.total;
  const firstCovered = truncated
    ? shiftWeeks(startOfWeek(dates[0]), 1)
    : startOfWeek(dates[0]);
  const windowStart = shiftWeeks(currentWeek, -(LESSON_TREND_WEEKS - 1));
  const start = firstCovered > windowStart ? firstCovered : windowStart;

  const counts = new Map<number, Record<ContentCategory, number>>();
  for (const { date, category } of dated) {
    const key = startOfWeek(date).getTime();
    const week = counts.get(key) ?? {
      TOPIC_SHORT: 0,
      PAST_PAPER: 0,
      LIVE: 0,
    };
    week[category] += 1;
    counts.set(key, week);
  }

  const weeks: LessonWeek[] = [];
  for (let week = start; week <= currentWeek; week = shiftWeeks(week, 1)) {
    const day = week.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
    });
    const byCategory = counts.get(week.getTime()) ?? {
      TOPIC_SHORT: 0,
      PAST_PAPER: 0,
      LIVE: 0,
    };
    weeks.push({
      label: day,
      caption: `Week of ${day}`,
      value:
        byCategory.TOPIC_SHORT + byCategory.PAST_PAPER + byCategory.LIVE,
      byCategory,
      inProgress: week.getTime() === currentWeek.getTime(),
    });
  }

  return weeks;
};
