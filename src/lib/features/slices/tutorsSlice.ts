import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

import type { PostContentPage, Tutor } from '@/gql/type';
import {
  fetchTutor,
  fetchTutorContent,
  fetchTutors,
} from '@/lib/features/action';
import type { RootState } from '@/lib/store';

export const TUTOR_PAGE_SIZE = 24;

type TutorsState = {
  items: Tutor[];
  search: string;
  offset: number;
  hasMore: boolean;
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  selected: Tutor | null;
  isLoadingSelected: boolean;
  selectedError: string | null;
  selectedContent: PostContentPage | null;
  isLoadingSelectedContent: boolean;
};

const initialState: TutorsState = {
  items: [],
  search: '',
  offset: 0,
  hasMore: false,
  isLoading: false,
  isLoadingMore: false,
  error: null,
  selected: null,
  isLoadingSelected: false,
  selectedError: null,
  selectedContent: null,
  isLoadingSelectedContent: false,
};

const tutorsSlice = createSlice({
  name: 'tutorsSlice',
  initialState,
  reducers: {
    searchChanged: (state, action: PayloadAction<string>) => {
      state.search = action.payload;
    },
    selectionCleared: (state) => {
      state.selected = null;
      state.selectedContent = null;
      state.selectedError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTutors.pending, (state, action) => {
        if ((action.meta.arg.offset ?? 0) > 0) {
          state.isLoadingMore = true;
        } else {
          state.isLoading = true;
        }
        state.error = null;
      })
      .addCase(fetchTutors.fulfilled, (state, action) => {
        const { items, offset } = action.payload;
        state.isLoading = false;
        state.isLoadingMore = false;
        state.items = offset > 0 ? [...state.items, ...items] : items;
        state.offset = offset;
        state.hasMore = items.length === TUTOR_PAGE_SIZE;
      })
      .addCase(fetchTutors.rejected, (state, action) => {
        state.isLoading = false;
        state.isLoadingMore = false;
        state.error =
          (action.payload as string | null) ??
          action.error.message ??
          'Unable to load tutors.';
      })
      .addCase(fetchTutor.pending, (state) => {
        state.isLoadingSelected = true;
        state.selectedError = null;
      })
      .addCase(fetchTutor.fulfilled, (state, action) => {
        state.isLoadingSelected = false;
        state.selected = action.payload;
      })
      .addCase(fetchTutor.rejected, (state, action) => {
        state.isLoadingSelected = false;
        state.selectedError =
          (action.payload as string | null) ??
          action.error.message ??
          'Unable to load this tutor.';
      })
      .addCase(fetchTutorContent.pending, (state) => {
        state.isLoadingSelectedContent = true;
      })
      .addCase(fetchTutorContent.fulfilled, (state, action) => {
        state.isLoadingSelectedContent = false;
        // The lessons list is paged rather than grown, so each page replaces
        // the one before it and the section keeps a fixed height.
        state.selectedContent = action.payload.page;
      })
      .addCase(fetchTutorContent.rejected, (state) => {
        state.isLoadingSelectedContent = false;
        state.selectedContent = null;
      });
  },
});

export const { searchChanged, selectionCleared } = tutorsSlice.actions;
export const tutorsReducer = tutorsSlice.reducer;

export const selectTutors = (state: RootState) => state.tutors;

/**
 * Platform totals summed from the loaded page. The API has no aggregate
 * query, so these describe what has been fetched — the dashboard says so.
 */
export const selectTutorTotals = (state: RootState) =>
  state.tutors.items.reduce(
    (totals, tutor) => ({
      tutors: totals.tutors + 1,
      subjects: totals.subjects + tutor.subjectCount,
      subscribers: totals.subscribers + tutor.subscriberCount,
      videos: totals.videos + tutor.videoCount,
    }),
    { tutors: 0, subjects: 0, subscribers: 0, videos: 0 },
  );
