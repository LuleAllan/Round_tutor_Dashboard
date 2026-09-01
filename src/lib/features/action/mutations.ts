import { createAsyncThunk } from '@reduxjs/toolkit';

import {
  ADMIN_DELETE_USER_MUTATION,
  ADMIN_UPDATE_USER_MUTATION,
  APPROVE_CASH_REQUEST_MUTATION,
  CHANGE_PASSWORD_MUTATION,
  CREATE_SCHOOL_MUTATION,
  CREATE_VIDEO_PLAYBACK_URL_MUTATION,
  DELETE_LIVE_SESSION_MUTATION,
  DELETE_POST_CONTENT_MUTATION,
  DELETE_SCHOOL_MUTATION,
  REJECT_CASH_REQUEST_MUTATION,
  SIGN_IN_MUTATION,
  UPDATE_PROFILE_MUTATION,
  UPDATE_SCHOOL_MUTATION,
} from '@/gql/mutations';
import type {
  AdminDeleteUserMutationData,
  AdminDeleteUserMutationVariables,
  AdminUpdateUserMutationData,
  AdminUpdateUserMutationVariables,
  ApproveCashRequestMutationData,
  ApproveCashRequestMutationVariables,
  ChangePasswordMutationData,
  ChangePasswordMutationVariables,
  CreateSchoolMutationData,
  CreateSchoolMutationVariables,
  CreateVideoPlaybackUrlMutationData,
  CreateVideoPlaybackUrlMutationVariables,
  DeleteLiveSessionMutationData,
  DeleteLiveSessionMutationVariables,
  DeletePostContentMutationData,
  DeletePostContentMutationVariables,
  DeleteSchoolMutationData,
  DeleteSchoolMutationVariables,
  ManagedRole,
  RejectCashRequestMutationData,
  RejectCashRequestMutationVariables,
  SignInMutationData,
  SignInMutationVariables,
  UpdateProfileMutationData,
  UpdateProfileMutationVariables,
  UpdateSchoolMutationData,
  UpdateSchoolMutationVariables,
} from '@/gql/type';
import { apolloClient } from '@/lib/apollo-client';
import {
  canUseAdminConsole,
  deleteAccessToken,
  getAccessToken,
  NON_ADMIN_ACCOUNT_MESSAGE,
  saveAccessToken,
  toErrorMessage,
} from '@/lib/features/utils/auth';

export const signInAdmin = createAsyncThunk(
  'authSlice/signInAdmin',
  async (input: SignInMutationVariables['input'], { rejectWithValue }) => {
    try {
      const { data } = await apolloClient.mutate<
        SignInMutationData,
        SignInMutationVariables
      >({ mutation: SIGN_IN_MUTATION, variables: { input } });

      const payload = data?.signIn;
      if (!payload) {
        return rejectWithValue('Sign in did not return a session.');
      }

      // A teacher or student holds a valid token but no admin resolver would
      // answer it, so the session is dropped rather than half-granted.
      if (!canUseAdminConsole(payload.user)) {
        return rejectWithValue(NON_ADMIN_ACCOUNT_MESSAGE);
      }

      saveAccessToken(payload.accessToken);
      return payload;
    } catch (error) {
      return rejectWithValue(
        toErrorMessage(error, 'Wrong email or password.'),
      );
    }
  },
);

/**
 * Reads the token left in storage by a previous visit. It is only trusted far
 * enough to ask `me` who it belongs to — an expired token or a demoted account
 * ends the session here rather than at the first admin query.
 */
export const restoreSession = createAsyncThunk(
  'authSlice/restoreSession',
  async (_: void, { rejectWithValue }) => {
    const accessToken = getAccessToken();
    if (!accessToken) return rejectWithValue(null);
    return accessToken;
  },
);

export const signOutAdmin = createAsyncThunk(
  'authSlice/signOutAdmin',
  async () => {
    deleteAccessToken();
    await apolloClient.clearStore();
  },
);

export const approveCashRequest = createAsyncThunk(
  'cashRequestsSlice/approve',
  async (id: string, { rejectWithValue }) => {
    try {
      const { data } = await apolloClient.mutate<
        ApproveCashRequestMutationData,
        ApproveCashRequestMutationVariables
      >({ mutation: APPROVE_CASH_REQUEST_MUTATION, variables: { id } });

      if (!data?.approveCashRequest) {
        return rejectWithValue('The approval did not come back.');
      }
      return data.approveCashRequest;
    } catch (error) {
      return rejectWithValue(
        toErrorMessage(error, 'Unable to approve this withdrawal.'),
      );
    }
  },
);

export const rejectCashRequest = createAsyncThunk(
  'cashRequestsSlice/reject',
  async (
    input: RejectCashRequestMutationVariables['input'],
    { rejectWithValue },
  ) => {
    try {
      const { data } = await apolloClient.mutate<
        RejectCashRequestMutationData,
        RejectCashRequestMutationVariables
      >({ mutation: REJECT_CASH_REQUEST_MUTATION, variables: { input } });

      if (!data?.rejectCashRequest) {
        return rejectWithValue('The rejection did not come back.');
      }
      return data.rejectCashRequest;
    } catch (error) {
      return rejectWithValue(
        toErrorMessage(error, 'Unable to reject this withdrawal.'),
      );
    }
  },
);

export const changeAdminPassword = createAsyncThunk(
  'profileSlice/changePassword',
  async (
    input: ChangePasswordMutationVariables['input'],
    { rejectWithValue },
  ) => {
    try {
      const { data } = await apolloClient.mutate<
        ChangePasswordMutationData,
        ChangePasswordMutationVariables
      >({ mutation: CHANGE_PASSWORD_MUTATION, variables: { input } });

      return data?.changePassword.message ?? 'Password changed.';
    } catch (error) {
      return rejectWithValue(
        toErrorMessage(error, 'Unable to change your password.'),
      );
    }
  },
);

export const updateAdminProfile = createAsyncThunk(
  'profileSlice/updateProfile',
  async (
    input: UpdateProfileMutationVariables['input'],
    { rejectWithValue },
  ) => {
    try {
      const { data } = await apolloClient.mutate<
        UpdateProfileMutationData,
        UpdateProfileMutationVariables
      >({ mutation: UPDATE_PROFILE_MUTATION, variables: { input } });

      if (!data?.updateProfile) {
        return rejectWithValue('The profile did not come back.');
      }
      return data.updateProfile;
    } catch (error) {
      return rejectWithValue(
        toErrorMessage(error, 'Unable to save your profile.'),
      );
    }
  },
);

export const createPlaybackUrl = createAsyncThunk(
  'contentSlice/createPlaybackUrl',
  async (postContentId: string, { rejectWithValue }) => {
    try {
      const { data } = await apolloClient.mutate<
        CreateVideoPlaybackUrlMutationData,
        CreateVideoPlaybackUrlMutationVariables
      >({
        mutation: CREATE_VIDEO_PLAYBACK_URL_MUTATION,
        variables: { postContentId },
      });

      if (!data?.createVideoPlaybackUrl) {
        return rejectWithValue('No playback URL came back.');
      }
      return data.createVideoPlaybackUrl;
    } catch (error) {
      return rejectWithValue(
        toErrorMessage(error, 'Unable to open this lesson.'),
      );
    }
  },
);

/**
 * Deletes a lesson outright. The id is returned so the slice can drop the row
 * without refetching the page it was on.
 */
export const deleteLesson = createAsyncThunk(
  'contentSlice/deleteLesson',
  async (id: string, { rejectWithValue }) => {
    try {
      const { data } = await apolloClient.mutate<
        DeletePostContentMutationData,
        DeletePostContentMutationVariables
      >({ mutation: DELETE_POST_CONTENT_MUTATION, variables: { id } });

      if (!data?.deletePostContent) {
        return rejectWithValue('The lesson was not deleted.');
      }
      return { id, message: data.deletePostContent.message };
    } catch (error) {
      return rejectWithValue(
        toErrorMessage(error, 'Unable to delete this lesson.'),
      );
    }
  },
);

export const updateAdminUser = createAsyncThunk(
  'usersSlice/updateAdminUser',
  async (
    variables: AdminUpdateUserMutationVariables,
    { rejectWithValue },
  ) => {
    try {
      const { data } = await apolloClient.mutate<
        AdminUpdateUserMutationData,
        AdminUpdateUserMutationVariables
      >({ mutation: ADMIN_UPDATE_USER_MUTATION, variables });

      if (!data?.adminUpdateUser) {
        return rejectWithValue('The account did not come back.');
      }
      return data.adminUpdateUser;
    } catch (error) {
      return rejectWithValue(
        toErrorMessage(error, 'Unable to save this account.'),
      );
    }
  },
);

/** The id comes back with the message so the slice can drop the row. */
export const deleteAdminUser = createAsyncThunk(
  'usersSlice/deleteAdminUser',
  async (
    { id, role }: AdminDeleteUserMutationVariables & { role: ManagedRole },
    { rejectWithValue },
  ) => {
    try {
      const { data } = await apolloClient.mutate<
        AdminDeleteUserMutationData,
        AdminDeleteUserMutationVariables
      >({ mutation: ADMIN_DELETE_USER_MUTATION, variables: { id } });

      if (!data?.adminDeleteUser) {
        return rejectWithValue('The account was not deleted.');
      }
      return { id, role, message: data.adminDeleteUser.message };
    } catch (error) {
      return rejectWithValue(
        toErrorMessage(error, 'Unable to delete this account.'),
      );
    }
  },
);

export const createSchool = createAsyncThunk(
  'schoolsSlice/createSchool',
  async (input: CreateSchoolMutationVariables['input'], { rejectWithValue }) => {
    try {
      const { data } = await apolloClient.mutate<
        CreateSchoolMutationData,
        CreateSchoolMutationVariables
      >({ mutation: CREATE_SCHOOL_MUTATION, variables: { input } });

      if (!data?.createSchool) {
        return rejectWithValue('The school did not come back.');
      }
      return data.createSchool;
    } catch (error) {
      return rejectWithValue(
        toErrorMessage(error, 'Unable to register this school.'),
      );
    }
  },
);

export const updateSchool = createAsyncThunk(
  'schoolsSlice/updateSchool',
  async (variables: UpdateSchoolMutationVariables, { rejectWithValue }) => {
    try {
      const { data } = await apolloClient.mutate<
        UpdateSchoolMutationData,
        UpdateSchoolMutationVariables
      >({ mutation: UPDATE_SCHOOL_MUTATION, variables });

      if (!data?.updateSchool) {
        return rejectWithValue('The school did not come back.');
      }
      return data.updateSchool;
    } catch (error) {
      return rejectWithValue(
        toErrorMessage(error, 'Unable to save this school.'),
      );
    }
  },
);

export const deleteSchool = createAsyncThunk(
  'schoolsSlice/deleteSchool',
  async (id: string, { rejectWithValue }) => {
    try {
      const { data } = await apolloClient.mutate<
        DeleteSchoolMutationData,
        DeleteSchoolMutationVariables
      >({ mutation: DELETE_SCHOOL_MUTATION, variables: { id } });

      if (!data?.deleteSchool) {
        return rejectWithValue('The school was not removed.');
      }
      return { id, message: data.deleteSchool.message };
    } catch (error) {
      return rejectWithValue(
        toErrorMessage(error, 'Unable to remove this school.'),
      );
    }
  },
);

export const deleteLiveSession = createAsyncThunk(
  'liveClassesSlice/deleteLiveSession',
  async (id: string, { rejectWithValue }) => {
    try {
      const { data } = await apolloClient.mutate<
        DeleteLiveSessionMutationData,
        DeleteLiveSessionMutationVariables
      >({ mutation: DELETE_LIVE_SESSION_MUTATION, variables: { id } });

      if (!data?.deleteLiveSession) {
        return rejectWithValue('The live class was not deleted.');
      }
      return { id, message: data.deleteLiveSession.message };
    } catch (error) {
      return rejectWithValue(
        toErrorMessage(error, 'Unable to delete this live class.'),
      );
    }
  },
);
