import { createSlice } from '@reduxjs/toolkit';

import type { AdminUser, ManagedRole } from '@/gql/type';
import {
  deleteAdminUser,
  fetchAdminUsers,
  updateAdminUser,
} from '@/lib/features/action';
import type { RootState } from '@/lib/store';

export const USER_PAGE_SIZE = 20;

type UserList = {
  items: AdminUser[];
  total: number;
  isLoading: boolean;
  error: string | null;
};

/**
 * Teachers and students are one list shape, kept side by side so moving
 * between the two pages does not flash the other role's rows while the new
 * page loads.
 */
type UsersState = Record<ManagedRole, UserList>;

const emptyList = (): UserList => ({
  items: [],
  total: 0,
  isLoading: false,
  error: null,
});

const initialState: UsersState = {
  TEACHER: emptyList(),
  STUDENT: emptyList(),
};

const usersSlice = createSlice({
  name: 'usersSlice',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminUsers.pending, (state, action) => {
        const list = state[action.meta.arg.role];
        list.isLoading = true;
        list.error = null;
      })
      .addCase(fetchAdminUsers.fulfilled, (state, action) => {
        const list = state[action.payload.role];
        list.isLoading = false;
        // Paged rather than grown, so a page replaces the one before it.
        list.items = action.payload.page.items;
        list.total = action.payload.page.total;
      })
      .addCase(fetchAdminUsers.rejected, (state, action) => {
        const list = state[action.meta.arg.role];
        list.isLoading = false;
        list.error =
          (action.payload as string | null) ??
          action.error.message ??
          'Unable to load accounts.';
      })
      .addCase(updateAdminUser.fulfilled, (state, action) => {
        const role = action.payload.role as ManagedRole;
        const list = state[role];
        if (!list) return;
        list.items = list.items.map((user) =>
          user.id === action.payload.id ? action.payload : user,
        );
      })
      .addCase(deleteAdminUser.fulfilled, (state, action) => {
        const list = state[action.payload.role];
        const before = list.items.length;
        list.items = list.items.filter((user) => user.id !== action.payload.id);
        if (list.items.length < before) list.total -= 1;
      });
  },
});

export const usersReducer = usersSlice.reducer;

export const selectUserList = (state: RootState, role: ManagedRole) =>
  state.users[role];
