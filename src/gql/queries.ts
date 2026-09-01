import { gql } from '@apollo/client';

/** Fields every cash-request row and detail panel needs. */
export const CASH_REQUEST_FIELDS = gql`
  fragment CashRequestFields on CashRequest {
    id
    status
    amount
    feeAmount
    currency
    phoneNumber
    note
    message
    reviewedAt
    rejectionReason
    createdAt
    updatedAt
    teacher {
      id
      firstName
      lastName
      phoneNumber
      email
    }
    payout {
      reference
      status
      amount
      currency
      phoneNumber
      message
      createdAt
      paidAt
    }
  }
`;

export const SUBJECT_FIELDS = gql`
  fragment SubjectFields on Subject {
    id
    name
    className
    topicShortPrice
    pastPaperPrice
    livePrice
    slogan
    subscriberCount
    updatedAt
    tutorId
  }
`;

export const POST_CONTENT_FIELDS = gql`
  fragment PostContentFields on PostContent {
    id
    streamUid
    durationSecs
    thumbnailUrl
    category
    topic
    partNumber
    description
    subjectId
    viewCount
    likeCount
    createdAt
    updatedAt
  }
`;

export const ME_QUERY = gql`
  query Me {
    me {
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

export const HEALTH_QUERY = gql`
  query Health {
    health {
      status
      timestamp
    }
  }
`;

/**
 * Admin-only. Oldest first, so the teacher who has waited longest is dealt
 * with first — the ordering is the queue, not a detail.
 */
export const PENDING_CASH_REQUESTS_QUERY = gql`
  ${CASH_REQUEST_FIELDS}
  query PendingCashRequests($limit: Int, $offset: Int) {
    pendingCashRequests(limit: $limit, offset: $offset) {
      ...CashRequestFields
    }
  }
`;

/**
 * Admin-only. What has been collected platform-wide, and what is still owed to
 * tutors. `totalCollected` is the gross students were charged, so it includes
 * the provider fee no tutor ever saw — `totalTutorEarnings` is the part that
 * funded wallets.
 */
export const PLATFORM_TOTALS_QUERY = gql`
  query PlatformTotals {
    platformTotals {
      currency
      totalCollected
      totalFees
      totalTutorEarnings
      collectionCount
      outstandingWalletBalance
      totalWithdrawn
      totalWithdrawalFees
    }
  }
`;

/** Admin-only. Every tutor's wallet, largest balance first. */
export const TEACHER_WALLETS_QUERY = gql`
  query TeacherWallets(
    $search: String
    $teacherIds: [ID!]
    $limit: Int
    $offset: Int
  ) {
    teacherWallets(
      search: $search
      teacherIds: $teacherIds
      limit: $limit
      offset: $offset
    ) {
      teacherId
      firstName
      lastName
      phoneNumber
      email
      balance
      currency
      pendingPayoutAmount
      totalEarned
    }
  }
`;

/** Polled after an approval until the transfer settles. */
export const PAYOUT_QUERY = gql`
  query Payout($reference: ID!) {
    payout(reference: $reference) {
      reference
      status
      amount
      currency
      phoneNumber
      message
      createdAt
      paidAt
    }
  }
`;

export const TUTORS_QUERY = gql`
  ${SUBJECT_FIELDS}
  query Tutors($search: String, $limit: Int, $offset: Int) {
    tutors(search: $search, limit: $limit, offset: $offset) {
      id
      title
      firstName
      lastName
      headshotUrl
      school {
        id
        name
      }
      className
      email
      phoneNumber
      subjectCount
      subscriberCount
      videoCount
      subjects {
        ...SubjectFields
      }
    }
  }
`;

export const TUTOR_QUERY = gql`
  ${SUBJECT_FIELDS}
  query Tutor($id: ID!) {
    tutor(id: $id) {
      id
      title
      firstName
      lastName
      headshotUrl
      school {
        id
        name
      }
      className
      email
      phoneNumber
      subjectCount
      subscriberCount
      videoCount
      subjects {
        ...SubjectFields
      }
    }
  }
`;

export const TUTOR_CONTENT_QUERY = gql`
  ${POST_CONTENT_FIELDS}
  query TutorContent(
    $tutorId: ID!
    $subjectId: ID
    $category: ContentCategory
    $search: String
    $limit: Int
    $offset: Int
  ) {
    tutorContent(
      tutorId: $tutorId
      subjectId: $subjectId
      category: $category
      search: $search
      limit: $limit
      offset: $offset
    ) {
      items {
        ...PostContentFields
      }
      total
      hasMore
    }
  }
`;

export const CONTENT_FEED_QUERY = gql`
  ${POST_CONTENT_FIELDS}
  query ContentFeed(
    $tutorId: ID
    $subjectId: ID
    $category: ContentCategory
    $search: String
    $limit: Int
    $offset: Int
  ) {
    contentFeed(
      tutorId: $tutorId
      subjectId: $subjectId
      category: $category
      search: $search
      limit: $limit
      offset: $offset
    ) {
      items {
        ...PostContentFields
      }
      total
      hasMore
    }
  }
`;

export const CONTENT_QUERY = gql`
  ${POST_CONTENT_FIELDS}
  query Content($id: ID!) {
    content(id: $id) {
      ...PostContentFields
    }
  }
`;

export const ADMIN_USER_FIELDS = gql`
  fragment AdminUserFields on AdminUser {
    id
    title
    firstName
    lastName
    phoneNumber
    email
    gender
    schoolId
    school {
      id
      name
    }
    className
    headshotUrl
    role
    createdAt
  }
`;

export const SCHOOL_FIELDS = gql`
  fragment SchoolFields on School {
    id
    name
    location
    type
    contact
    createdAt
    updatedAt
  }
`;

/** Admin-only. Real platform-wide headcounts, not sums over a loaded page. */
export const ADMIN_STATS_QUERY = gql`
  query AdminStats {
    adminStats {
      studentCount
      teacherCount
      schoolCount
      weeklySignups {
        weekStart
        students
        teachers
      }
    }
  }
`;

/** Admin-only. Every account of one role, newest first. */
export const ADMIN_USERS_QUERY = gql`
  ${ADMIN_USER_FIELDS}
  query AdminUsers(
    $role: SignUpRole!
    $search: String
    $limit: Int
    $offset: Int
  ) {
    adminUsers(role: $role, search: $search, limit: $limit, offset: $offset) {
      items {
        ...AdminUserFields
      }
      total
      hasMore
    }
  }
`;

/** The same list the teacher app's signup school picker reads. */
export const SCHOOLS_QUERY = gql`
  ${SCHOOL_FIELDS}
  query Schools(
    $search: String
    $type: SchoolType
    $limit: Int
    $offset: Int
  ) {
    schools(search: $search, type: $type, limit: $limit, offset: $offset) {
      items {
        ...SchoolFields
      }
      total
      hasMore
    }
  }
`;

/**
 * Every tutor's live classes that have not ended, soonest first. The join link
 * is left out: the API only gives it to subscribers.
 */
export const LIVE_CLASSES_QUERY = gql`
  query LiveClasses($limit: Int, $offset: Int) {
    liveClasses(limit: $limit, offset: $offset) {
      items {
        id
        topic
        description
        startsAt
        endsAt
        provider
        subject {
          id
          name
          className
        }
        tutor {
          id
          title
          firstName
          lastName
          schoolName
        }
      }
      total
      hasMore
    }
  }
`;
