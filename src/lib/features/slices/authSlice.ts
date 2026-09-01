import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

import type { AuthUser } from '@/gql/type';
import {
  fetchProfile,
  restoreSession,
  signInAdmin,
  signOutAdmin,
} from '@/lib/features/action';
import { canUseAdminConsole } from '@/lib/features/utils/auth';
import type { RootState } from '@/lib/store';

type AuthState = {
  accessToken: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  /** True until the stored token has been read; gates the first paint. */
  isRestoring: boolean;
  isSigningIn: boolean;
  authError: string | null;
};

const initialState: AuthState = {
  accessToken: null,
  user: null,
  isAuthenticated: false,
  isRestoring: true,
  isSigningIn: false,
  authError: null,
};

const authSlice = createSlice({
  name: 'authSlice',
  initialState,
  reducers: {
    authErrorCleared: (state) => {
      state.authError = null;
    },
    sessionExpired: (state, action: PayloadAction<string | undefined>) => {
      state.accessToken = null;
      state.user = null;
      state.isAuthenticated = false;
      state.isRestoring = false;
      state.authError = action.payload ?? null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(signInAdmin.pending, (state) => {
        state.isSigningIn = true;
        state.authError = null;
      })
      .addCase(signInAdmin.fulfilled, (state, action) => {
        state.isSigningIn = false;
        state.accessToken = action.payload.accessToken;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.isRestoring = false;
        state.authError = null;
      })
      .addCase(signInAdmin.rejected, (state, action) => {
        state.isSigningIn = false;
        state.authError =
          (action.payload as string | null) ??
          action.error.message ??
          'Sign in failed.';
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.accessToken = action.payload;
        state.isAuthenticated = true;
        // `isRestoring` stays true until `me` confirms the token is still good
        // and still belongs to an admin.
      })
      .addCase(restoreSession.rejected, (state) => {
        state.isRestoring = false;
        state.isAuthenticated = false;
      })
      // `me` is the second half of restoring: it proves the token and tells us
      // the role, which the sign-in payload only knew at the time it was made.
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.isRestoring = false;
        const profile = action.payload;

        if (!canUseAdminConsole(profile)) {
          state.accessToken = null;
          state.user = null;
          state.isAuthenticated = false;
          return;
        }

        state.isAuthenticated = true;
        state.user = {
          id: profile.id,
          firstName: profile.firstName,
          lastName: profile.lastName,
          phoneNumber: profile.phoneNumber,
          role: profile.role,
        };
      })
      .addCase(fetchProfile.rejected, (state) => {
        state.isRestoring = false;
        state.accessToken = null;
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(signOutAdmin.fulfilled, () => ({
        ...initialState,
        isRestoring: false,
      }));
  },
});

export const { authErrorCleared, sessionExpired } = authSlice.actions;
export const authReducer = authSlice.reducer;

export const selectAuth = (state: RootState) => state.auth;
export const selectIsAuthenticated = (state: RootState) =>
  state.auth.isAuthenticated;
export const selectAuthUser = (state: RootState) => state.auth.user;
