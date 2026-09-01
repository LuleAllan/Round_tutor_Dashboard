import { createSlice } from '@reduxjs/toolkit';

import type { School } from '@/gql/type';
import {
  createSchool,
  deleteSchool,
  fetchSchools,
  updateSchool,
} from '@/lib/features/action';
import type { RootState } from '@/lib/store';

export const SCHOOL_PAGE_SIZE = 20;

type SchoolsState = {
  items: School[];
  total: number;
  isLoading: boolean;
  error: string | null;
};

const initialState: SchoolsState = {
  items: [],
  total: 0,
  isLoading: false,
  error: null,
};

const schoolsSlice = createSlice({
  name: 'schoolsSlice',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSchools.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchSchools.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload.items;
        state.total = action.payload.total;
      })
      .addCase(fetchSchools.rejected, (state, action) => {
        state.isLoading = false;
        state.error =
          (action.payload as string | null) ??
          action.error.message ??
          'Unable to load schools.';
      })
      // A new school is not spliced in: the list is alphabetical and paged, so
      // where it belongs is the server's to say. The page refetches instead.
      .addCase(createSchool.fulfilled, (state) => {
        state.total += 1;
      })
      .addCase(updateSchool.fulfilled, (state, action) => {
        state.items = state.items.map((school) =>
          school.id === action.payload.id ? action.payload : school,
        );
      })
      .addCase(deleteSchool.fulfilled, (state, action) => {
        const before = state.items.length;
        state.items = state.items.filter(
          (school) => school.id !== action.payload.id,
        );
        if (state.items.length < before) state.total -= 1;
      });
  },
});

export const schoolsReducer = schoolsSlice.reducer;

export const selectSchools = (state: RootState) => state.schools;
