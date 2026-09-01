import { createSlice } from '@reduxjs/toolkit';

import type { LiveClass } from '@/gql/type';
import { deleteLiveSession, fetchLiveClasses } from '@/lib/features/action';
import type { RootState } from '@/lib/store';

export const LIVE_CLASS_PAGE_SIZE = 20;

type LiveClassesState = {
  items: LiveClass[];
  total: number;
  isLoading: boolean;
  error: string | null;
};

const initialState: LiveClassesState = {
  items: [],
  total: 0,
  isLoading: false,
  error: null,
};

const liveClassesSlice = createSlice({
  name: 'liveClassesSlice',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchLiveClasses.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchLiveClasses.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload.items;
        state.total = action.payload.total;
      })
      .addCase(fetchLiveClasses.rejected, (state, action) => {
        state.isLoading = false;
        state.error =
          (action.payload as string | null) ??
          action.error.message ??
          'Unable to load live classes.';
      })
      .addCase(deleteLiveSession.fulfilled, (state, action) => {
        const before = state.items.length;
        state.items = state.items.filter(
          (liveClass) => liveClass.id !== action.payload.id,
        );
        if (state.items.length < before) state.total -= 1;
      });
  },
});

export const liveClassesReducer = liveClassesSlice.reducer;

export const selectLiveClasses = (state: RootState) => state.liveClasses;
