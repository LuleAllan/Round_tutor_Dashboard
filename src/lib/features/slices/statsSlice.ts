import { createSlice } from '@reduxjs/toolkit';

import type { AdminStats } from '@/gql/type';
import { fetchAdminStats } from '@/lib/features/action';
import type { RootState } from '@/lib/store';

type StatsState = {
  stats: AdminStats | null;
  isLoading: boolean;
  error: string | null;
};

const initialState: StatsState = {
  stats: null,
  isLoading: false,
  error: null,
};

const statsSlice = createSlice({
  name: 'statsSlice',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminStats.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAdminStats.fulfilled, (state, action) => {
        state.isLoading = false;
        state.stats = action.payload;
      })
      .addCase(fetchAdminStats.rejected, (state, action) => {
        state.isLoading = false;
        state.error =
          (action.payload as string | null) ??
          action.error.message ??
          'Unable to load the headcounts.';
      });
  },
});

export const statsReducer = statsSlice.reducer;

export const selectStats = (state: RootState) => state.stats;
