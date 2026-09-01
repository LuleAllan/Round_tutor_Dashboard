import { createAsyncThunk } from '@reduxjs/toolkit';

import {
  ADMIN_STATS_QUERY,
  ADMIN_USERS_QUERY,
  CONTENT_FEED_QUERY,
  CONTENT_QUERY,
  HEALTH_QUERY,
  LIVE_CLASSES_QUERY,
  ME_QUERY,
  PAYOUT_QUERY,
  PENDING_CASH_REQUESTS_QUERY,
  PLATFORM_TOTALS_QUERY,
  SCHOOLS_QUERY,
  TEACHER_WALLETS_QUERY,
  TUTORS_QUERY,
  TUTOR_CONTENT_QUERY,
  TUTOR_QUERY,
} from '@/gql/queries';
import type {
  AdminStatsQueryData,
  AdminUsersQueryData,
  AdminUsersQueryVariables,
  ContentFeedQueryData,
  ContentFeedQueryVariables,
  ContentQueryData,
  ContentQueryVariables,
  HealthQueryData,
  LiveClassesQueryData,
  LiveClassesQueryVariables,
  MeQueryData,
  PayoutQueryData,
  PayoutQueryVariables,
  PendingCashRequestsQueryData,
  PendingCashRequestsQueryVariables,
  PlatformTotalsQueryData,
  SchoolsQueryData,
  SchoolsQueryVariables,
  TeacherWalletsQueryData,
  TeacherWalletsQueryVariables,
  TutorContentQueryData,
  TutorContentQueryVariables,
  TutorQueryData,
  TutorQueryVariables,
  TutorsQueryData,
  TutorsQueryVariables,
} from '@/gql/type';
import { apolloClient } from '@/lib/apollo-client';
import { toErrorMessage } from '@/lib/features/utils/auth';

export const fetchProfile = createAsyncThunk(
  'profileSlice/fetchProfile',
  async (_: void, { rejectWithValue }) => {
    try {
      const { data } = await apolloClient.query<MeQueryData>({
        query: ME_QUERY,
        fetchPolicy: 'network-only',
      });
      if (!data) return rejectWithValue('The profile did not come back.');
      return data.me;
    } catch (error) {
      return rejectWithValue(
        toErrorMessage(error, 'Unable to load your profile.'),
      );
    }
  },
);

export const fetchHealth = createAsyncThunk(
  'dashboardSlice/fetchHealth',
  async (_: void, { rejectWithValue }) => {
    try {
      const { data } = await apolloClient.query<HealthQueryData>({
        query: HEALTH_QUERY,
        fetchPolicy: 'network-only',
      });
      if (!data) return rejectWithValue('The API did not respond.');
      return data.health;
    } catch (error) {
      return rejectWithValue(toErrorMessage(error, 'The API did not respond.'));
    }
  },
);

export const fetchPendingCashRequests = createAsyncThunk(
  'cashRequestsSlice/fetchPending',
  async (variables: PendingCashRequestsQueryVariables, { rejectWithValue }) => {
    try {
      const { data } = await apolloClient.query<PendingCashRequestsQueryData>({
        query: PENDING_CASH_REQUESTS_QUERY,
        variables,
        fetchPolicy: 'network-only',
      });
      if (!data) return rejectWithValue('The withdrawal queue did not come back.');
      return {
        items: data.pendingCashRequests,
        offset: variables.offset ?? 0,
      };
    } catch (error) {
      return rejectWithValue(
        toErrorMessage(error, 'Unable to load the withdrawal queue.'),
      );
    }
  },
);

export const fetchPlatformTotals = createAsyncThunk(
  'financeSlice/fetchPlatformTotals',
  async (_: void, { rejectWithValue }) => {
    try {
      const { data } = await apolloClient.query<PlatformTotalsQueryData>({
        query: PLATFORM_TOTALS_QUERY,
        fetchPolicy: 'network-only',
      });
      if (!data) return rejectWithValue('The platform totals did not come back.');
      return data.platformTotals;
    } catch (error) {
      return rejectWithValue(
        toErrorMessage(error, 'Unable to load the platform totals.'),
      );
    }
  },
);

export const fetchTeacherWallets = createAsyncThunk(
  'financeSlice/fetchTeacherWallets',
  async (variables: TeacherWalletsQueryVariables, { rejectWithValue }) => {
    try {
      const { data } = await apolloClient.query<TeacherWalletsQueryData>({
        query: TEACHER_WALLETS_QUERY,
        variables,
        fetchPolicy: 'network-only',
      });
      if (!data) return rejectWithValue('The tutor wallets did not come back.');
      return {
        items: data.teacherWallets,
        offset: variables.offset ?? 0,
      };
    } catch (error) {
      return rejectWithValue(
        toErrorMessage(error, 'Unable to load the tutor wallets.'),
      );
    }
  },
);

/**
 * Polled after an approval: MarzPay confirms out of band, so a request sits at
 * PROCESSING until the transfer lands.
 */
export const fetchPayout = createAsyncThunk(
  'cashRequestsSlice/fetchPayout',
  async (variables: PayoutQueryVariables, { rejectWithValue }) => {
    try {
      const { data } = await apolloClient.query<PayoutQueryData>({
        query: PAYOUT_QUERY,
        variables,
        fetchPolicy: 'network-only',
      });
      if (!data) return rejectWithValue('The transfer status did not come back.');
      return data.payout;
    } catch (error) {
      return rejectWithValue(
        toErrorMessage(error, 'Unable to check the transfer status.'),
      );
    }
  },
);

export const fetchTutors = createAsyncThunk(
  'tutorsSlice/fetchTutors',
  async (variables: TutorsQueryVariables, { rejectWithValue }) => {
    try {
      const { data } = await apolloClient.query<TutorsQueryData>({
        query: TUTORS_QUERY,
        variables,
        fetchPolicy: 'network-only',
      });
      if (!data) return rejectWithValue('The tutor list did not come back.');
      return { items: data.tutors, offset: variables.offset ?? 0 };
    } catch (error) {
      return rejectWithValue(toErrorMessage(error, 'Unable to load tutors.'));
    }
  },
);

export const fetchTutor = createAsyncThunk(
  'tutorsSlice/fetchTutor',
  async (variables: TutorQueryVariables, { rejectWithValue }) => {
    try {
      const { data } = await apolloClient.query<TutorQueryData>({
        query: TUTOR_QUERY,
        variables,
        fetchPolicy: 'network-only',
      });
      if (!data) return rejectWithValue('That tutor did not come back.');
      return data.tutor;
    } catch (error) {
      return rejectWithValue(
        toErrorMessage(error, 'Unable to load this tutor.'),
      );
    }
  },
);

export const fetchTutorContent = createAsyncThunk(
  'tutorsSlice/fetchTutorContent',
  async (variables: TutorContentQueryVariables, { rejectWithValue }) => {
    try {
      const { data } = await apolloClient.query<TutorContentQueryData>({
        query: TUTOR_CONTENT_QUERY,
        variables,
        fetchPolicy: 'network-only',
      });
      if (!data) return rejectWithValue('Those lessons did not come back.');
      return { page: data.tutorContent, offset: variables.offset ?? 0 };
    } catch (error) {
      return rejectWithValue(
        toErrorMessage(error, "Unable to load this tutor's lessons."),
      );
    }
  },
);

export const fetchContentFeed = createAsyncThunk(
  'contentSlice/fetchContentFeed',
  async (variables: ContentFeedQueryVariables, { rejectWithValue }) => {
    try {
      const { data } = await apolloClient.query<ContentFeedQueryData>({
        query: CONTENT_FEED_QUERY,
        variables,
        fetchPolicy: 'network-only',
      });
      if (!data) return rejectWithValue('The lesson feed did not come back.');
      return { page: data.contentFeed, offset: variables.offset ?? 0 };
    } catch (error) {
      return rejectWithValue(toErrorMessage(error, 'Unable to load lessons.'));
    }
  },
);

export const fetchContent = createAsyncThunk(
  'contentSlice/fetchContent',
  async (variables: ContentQueryVariables, { rejectWithValue }) => {
    try {
      const { data } = await apolloClient.query<ContentQueryData>({
        query: CONTENT_QUERY,
        variables,
        fetchPolicy: 'network-only',
      });
      if (!data) return rejectWithValue('That lesson did not come back.');
      return data.content;
    } catch (error) {
      return rejectWithValue(
        toErrorMessage(error, 'Unable to load this lesson.'),
      );
    }
  },
);

export const fetchAdminStats = createAsyncThunk(
  'statsSlice/fetchAdminStats',
  async (_: void, { rejectWithValue }) => {
    try {
      const { data } = await apolloClient.query<AdminStatsQueryData>({
        query: ADMIN_STATS_QUERY,
        fetchPolicy: 'network-only',
      });
      if (!data) return rejectWithValue('The headcounts did not come back.');
      return data.adminStats;
    } catch (error) {
      return rejectWithValue(
        toErrorMessage(error, 'Unable to load the headcounts.'),
      );
    }
  },
);

/** The role travels with the page so the slice knows which list it fills. */
export const fetchAdminUsers = createAsyncThunk(
  'usersSlice/fetchAdminUsers',
  async (variables: AdminUsersQueryVariables, { rejectWithValue }) => {
    try {
      const { data } = await apolloClient.query<AdminUsersQueryData>({
        query: ADMIN_USERS_QUERY,
        variables,
        fetchPolicy: 'network-only',
      });
      if (!data) return rejectWithValue('The account list did not come back.');
      return { role: variables.role, page: data.adminUsers };
    } catch (error) {
      return rejectWithValue(
        toErrorMessage(error, 'Unable to load accounts.'),
      );
    }
  },
);

export const fetchSchools = createAsyncThunk(
  'schoolsSlice/fetchSchools',
  async (variables: SchoolsQueryVariables, { rejectWithValue }) => {
    try {
      const { data } = await apolloClient.query<SchoolsQueryData>({
        query: SCHOOLS_QUERY,
        variables,
        fetchPolicy: 'network-only',
      });
      if (!data) return rejectWithValue('The school list did not come back.');
      return data.schools;
    } catch (error) {
      return rejectWithValue(toErrorMessage(error, 'Unable to load schools.'));
    }
  },
);

export const fetchLiveClasses = createAsyncThunk(
  'liveClassesSlice/fetchLiveClasses',
  async (variables: LiveClassesQueryVariables, { rejectWithValue }) => {
    try {
      const { data } = await apolloClient.query<LiveClassesQueryData>({
        query: LIVE_CLASSES_QUERY,
        variables,
        fetchPolicy: 'network-only',
      });
      if (!data) return rejectWithValue('The live classes did not come back.');
      return data.liveClasses;
    } catch (error) {
      return rejectWithValue(
        toErrorMessage(error, 'Unable to load live classes.'),
      );
    }
  },
);
