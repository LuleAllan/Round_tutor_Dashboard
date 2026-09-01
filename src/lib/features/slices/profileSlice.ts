import { createSlice } from '@reduxjs/toolkit';

import type { HealthStatus, UserProfile } from '@/gql/type';
import {
  changeAdminPassword,
  fetchHealth,
  fetchProfile,
  signOutAdmin,
  updateAdminProfile,
} from '@/lib/features/action';
import type { RootState } from '@/lib/store';

type ProfileState = {
  profile: UserProfile | null;
  isLoading: boolean;
  error: string | null;
  isSaving: boolean;
  saveError: string | null;
  savedMessage: string | null;
  isChangingPassword: boolean;
  passwordError: string | null;
  passwordMessage: string | null;
  health: HealthStatus | null;
  healthError: string | null;
};

const initialState: ProfileState = {
  profile: null,
  isLoading: false,
  error: null,
  isSaving: false,
  saveError: null,
  savedMessage: null,
  isChangingPassword: false,
  passwordError: null,
  passwordMessage: null,
  health: null,
  healthError: null,
};

const profileSlice = createSlice({
  name: 'profileSlice',
  initialState,
  reducers: {
    noticesCleared: (state) => {
      state.savedMessage = null;
      state.saveError = null;
      state.passwordMessage = null;
      state.passwordError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.profile = action.payload;
      })
      .addCase(fetchProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error =
          (action.payload as string | null) ??
          action.error.message ??
          'Unable to load your profile.';
      })
      .addCase(updateAdminProfile.pending, (state) => {
        state.isSaving = true;
        state.saveError = null;
        state.savedMessage = null;
      })
      .addCase(updateAdminProfile.fulfilled, (state, action) => {
        state.isSaving = false;
        state.profile = action.payload;
        state.savedMessage = 'Profile saved.';
      })
      .addCase(updateAdminProfile.rejected, (state, action) => {
        state.isSaving = false;
        state.saveError =
          (action.payload as string | null) ??
          action.error.message ??
          'Unable to save your profile.';
      })
      .addCase(changeAdminPassword.pending, (state) => {
        state.isChangingPassword = true;
        state.passwordError = null;
        state.passwordMessage = null;
      })
      .addCase(changeAdminPassword.fulfilled, (state, action) => {
        state.isChangingPassword = false;
        state.passwordMessage = action.payload;
      })
      .addCase(changeAdminPassword.rejected, (state, action) => {
        state.isChangingPassword = false;
        state.passwordError =
          (action.payload as string | null) ??
          action.error.message ??
          'Unable to change your password.';
      })
      .addCase(fetchHealth.fulfilled, (state, action) => {
        state.health = action.payload;
        state.healthError = null;
      })
      .addCase(fetchHealth.rejected, (state, action) => {
        state.health = null;
        state.healthError =
          (action.payload as string | null) ??
          action.error.message ??
          'The API did not respond.';
      })
      .addCase(signOutAdmin.fulfilled, () => initialState);
  },
});

export const { noticesCleared } = profileSlice.actions;
export const profileReducer = profileSlice.reducer;

export const selectProfile = (state: RootState) => state.profile;
