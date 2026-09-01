import { gql } from '@apollo/client';

import {
  ADMIN_USER_FIELDS,
  CASH_REQUEST_FIELDS,
  SCHOOL_FIELDS,
} from '@/gql/queries';

export const SIGN_IN_MUTATION = gql`
  mutation SignIn($input: SignInInput!) {
    signIn(input: $input) {
      accessToken
      user {
        id
        firstName
        lastName
        phoneNumber
        role
      }
    }
  }
`;

export const CHANGE_PASSWORD_MUTATION = gql`
  mutation ChangePassword($input: ChangePasswordInput!) {
    changePassword(input: $input) {
      message
    }
  }
`;

export const UPDATE_PROFILE_MUTATION = gql`
  mutation UpdateProfile($input: UpdateProfileInput!) {
    updateProfile(input: $input) {
      id
      title
      firstName
      lastName
      phoneNumber
      email
      gender
      school {
        id
        name
      }
      className
      headshotUrl
      role
    }
  }
`;

/**
 * Removes the lesson for good — its likes, views, and feedback go with it, and
 * so does the video in storage. There is no undo.
 */
export const DELETE_POST_CONTENT_MUTATION = gql`
  mutation DeletePostContent($id: ID!) {
    deletePostContent(id: $id) {
      message
    }
  }
`;

/** Admin-only. Starts the transfer; the returned request carries the payout. */
export const APPROVE_CASH_REQUEST_MUTATION = gql`
  ${CASH_REQUEST_FIELDS}
  mutation ApproveCashRequest($id: ID!) {
    approveCashRequest(id: $id) {
      ...CashRequestFields
    }
  }
`;

/** Admin-only. Releases the reserved money and shows the teacher the reason. */
export const REJECT_CASH_REQUEST_MUTATION = gql`
  ${CASH_REQUEST_FIELDS}
  mutation RejectCashRequest($input: RejectCashRequestInput!) {
    rejectCashRequest(input: $input) {
      ...CashRequestFields
    }
  }
`;

/**
 * Admins may play any lesson (`content.service.ts` grants access on role), so
 * a flagged video can be reviewed without holding a subscription.
 */
export const CREATE_VIDEO_PLAYBACK_URL_MUTATION = gql`
  mutation CreateVideoPlaybackUrl($postContentId: ID!) {
    createVideoPlaybackUrl(postContentId: $postContentId) {
      watchUrl
      hlsUrl
      thumbnailUrl
      expiresAt
    }
  }
`;

/** Admin-only. Partial — only the fields sent are written. */
export const ADMIN_UPDATE_USER_MUTATION = gql`
  ${ADMIN_USER_FIELDS}
  mutation AdminUpdateUser($id: ID!, $input: AdminUpdateUserInput!) {
    adminUpdateUser(id: $id, input: $input) {
      ...AdminUserFields
    }
  }
`;

/**
 * Admin-only. Refused by the API while the account has payment history, and
 * the refusal says why — the console shows that message as it comes.
 */
export const ADMIN_DELETE_USER_MUTATION = gql`
  mutation AdminDeleteUser($id: ID!) {
    adminDeleteUser(id: $id) {
      message
    }
  }
`;

export const CREATE_SCHOOL_MUTATION = gql`
  ${SCHOOL_FIELDS}
  mutation CreateSchool($input: SchoolInput!) {
    createSchool(input: $input) {
      ...SchoolFields
    }
  }
`;

export const UPDATE_SCHOOL_MUTATION = gql`
  ${SCHOOL_FIELDS}
  mutation UpdateSchool($id: ID!, $input: SchoolInput!) {
    updateSchool(id: $id, input: $input) {
      ...SchoolFields
    }
  }
`;

export const DELETE_SCHOOL_MUTATION = gql`
  mutation DeleteSchool($id: ID!) {
    deleteSchool(id: $id) {
      message
    }
  }
`;

/**
 * An admin may delete any tutor's session. Its preview clip goes with it, and
 * the API notifies the tutor and subscribed students.
 */
export const DELETE_LIVE_SESSION_MUTATION = gql`
  mutation DeleteLiveSession($id: ID!) {
    deleteLiveSession(id: $id) {
      message
    }
  }
`;
