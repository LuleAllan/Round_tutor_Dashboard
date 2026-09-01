/**
 * Hand-written mirrors of the backend schema in
 * `roundtutor-backend/src/graphql/*.gql`. Only the slice the admin console
 * reads is modelled — when a resolver grows a field, add it here and to the
 * document that selects it.
 */

export type Role = 'ADMIN' | 'TEACHER' | 'STUDENT';
export type Title = 'MR' | 'MS' | 'MRS';
export type Gender = 'MALE' | 'FEMALE' | 'OTHER';
export type ContentCategory = 'TOPIC_SHORT' | 'PAST_PAPER' | 'LIVE';
export type PaymentStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED';
export type CashRequestStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'COMPLETED'
  | 'FAILED';

export type AuthUser = {
  id: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  role: Role;
};

/** The school an account belongs to, read through the relation. */
export type SchoolRef = { id: string; name: string };

export type UserProfile = {
  id: string;
  title: Title | null;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string;
  gender: Gender | null;
  /** Null when the account has no registered school. */
  school: SchoolRef | null;
  className: string;
  headshotUrl: string | null;
  role: Role;
};

export type Subject = {
  id: string;
  name: string;
  className: string;
  topicShortPrice: number;
  pastPaperPrice: number;
  livePrice: number;
  slogan: string | null;
  subscriberCount: number;
  updatedAt: string;
  tutorId: string | null;
};

export type Tutor = {
  id: string;
  title: Title | null;
  firstName: string;
  lastName: string;
  headshotUrl: string | null;
  /** Null when the account has no registered school. */
  school: SchoolRef | null;
  className: string;
  email: string;
  phoneNumber: string;
  subjectCount: number;
  subscriberCount: number;
  videoCount: number;
  subjects: Subject[];
};

export type PostContent = {
  id: string;
  streamUid: string;
  durationSecs: number | null;
  thumbnailUrl: string | null;
  category: ContentCategory;
  topic: string;
  partNumber: number;
  description: string | null;
  subjectId: string;
  viewCount: number;
  likeCount: number;
  createdAt: string;
  updatedAt: string;
};

export type PostContentPage = {
  items: PostContent[];
  total: number;
  hasMore: boolean;
};

export type Payout = {
  reference: string;
  status: PaymentStatus;
  amount: number;
  currency: string;
  phoneNumber: string;
  message: string;
  createdAt: string;
  paidAt: string | null;
};

export type CashRequestTeacher = {
  id: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string;
};

export type CashRequest = {
  id: string;
  status: CashRequestStatus;
  /** What the tutor receives, exactly as requested. */
  amount: number;
  /** MarzPay's charge for sending it, taken from the wallet on top of `amount`. */
  feeAmount: number;
  currency: string;
  phoneNumber: string;
  note: string | null;
  message: string;
  reviewedAt: string | null;
  rejectionReason: string | null;
  payout: Payout | null;
  createdAt: string;
  updatedAt: string;
  teacher: CashRequestTeacher | null;
};

export type HealthStatus = {
  status: string;
  timestamp: string;
};

export type VideoPlaybackPayload = {
  watchUrl: string;
  hlsUrl: string;
  thumbnailUrl: string;
  expiresAt: string;
};

export type MessagePayload = { message: string };

/* ---------- Operation shapes ---------- */

/**
 * The API accepts either identifier and needs exactly one. The console always
 * sends `email`; the mobile apps send `phoneNumber`.
 */
export type SignInInput = {
  email?: string;
  phoneNumber?: string;
  password: string;
};
export type SignInMutationVariables = { input: SignInInput };
export type SignInMutationData = {
  signIn: { accessToken: string; user: AuthUser };
};

export type ChangePasswordInput = {
  currentPassword: string;
  newPassword: string;
};
export type ChangePasswordMutationVariables = { input: ChangePasswordInput };
export type ChangePasswordMutationData = { changePassword: MessagePayload };

export type UpdateProfileInput = {
  title?: Title;
  firstName?: string;
  lastName?: string;
  gender?: Gender;
  /** A pick from `schools`. */
  schoolId?: string;
  className?: string;
  phoneNumber?: string;
  email?: string;
  currentPassword?: string;
};
export type UpdateProfileMutationVariables = { input: UpdateProfileInput };
export type UpdateProfileMutationData = { updateProfile: UserProfile };

export type ApproveCashRequestMutationVariables = { id: string };
export type ApproveCashRequestMutationData = { approveCashRequest: CashRequest };

export type RejectCashRequestInput = { id: string; reason: string };
export type RejectCashRequestMutationVariables = {
  input: RejectCashRequestInput;
};
export type RejectCashRequestMutationData = { rejectCashRequest: CashRequest };

export type CreateVideoPlaybackUrlMutationVariables = { postContentId: string };
export type DeletePostContentMutationVariables = { id: string };
export type DeletePostContentMutationData = {
  deletePostContent: MessagePayload;
};

export type CreateVideoPlaybackUrlMutationData = {
  createVideoPlaybackUrl: VideoPlaybackPayload;
};

export type MeQueryData = { me: UserProfile };

export type PendingCashRequestsQueryVariables = {
  limit?: number;
  offset?: number;
};
export type PendingCashRequestsQueryData = {
  pendingCashRequests: CashRequest[];
};

/** Platform-wide money movement, for the admin overview. */
export type PlatformTotals = {
  currency: string;
  /** Gross charged to students, provider fee included. */
  totalCollected: number;
  totalFees: number;
  /** The tutors' 70% of `totalCollected` less `totalFees`. */
  totalTutorEarnings: number;
  collectionCount: number;
  /** What every tutor could withdraw right now. */
  outstandingWalletBalance: number;
  totalWithdrawn: number;
  totalWithdrawalFees: number;
};

/** One tutor's wallet as an admin sees it. */
export type TeacherWallet = {
  teacherId: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string;
  balance: number;
  currency: string;
  /** Held back by withdrawals awaiting approval or in flight. */
  pendingPayoutAmount: number;
  totalEarned: number;
};

export type PlatformTotalsQueryData = { platformTotals: PlatformTotals };

export type TeacherWalletsQueryVariables = {
  search?: string;
  /** Narrows to a known set of tutors, for a caller already holding a page. */
  teacherIds?: string[];
  limit?: number;
  offset?: number;
};
export type TeacherWalletsQueryData = { teacherWallets: TeacherWallet[] };

export type PayoutQueryVariables = { reference: string };
export type PayoutQueryData = { payout: Payout };

export type TutorsQueryVariables = {
  search?: string;
  limit?: number;
  offset?: number;
};
export type TutorsQueryData = { tutors: Tutor[] };

export type TutorQueryVariables = { id: string };
export type TutorQueryData = { tutor: Tutor };

export type TutorContentQueryVariables = {
  tutorId: string;
  subjectId?: string;
  category?: ContentCategory;
  search?: string;
  limit?: number;
  offset?: number;
};
export type TutorContentQueryData = { tutorContent: PostContentPage };

export type ContentFeedQueryVariables = {
  tutorId?: string;
  subjectId?: string;
  category?: ContentCategory;
  search?: string;
  limit?: number;
  offset?: number;
};
export type ContentFeedQueryData = { contentFeed: PostContentPage };

export type ContentQueryVariables = { id: string };
export type ContentQueryData = { content: PostContent };

export type HealthQueryData = { health: HealthStatus };

/* ---------- Accounts and schools ---------- */

/** The roles the console manages. An admin never appears in these lists. */
export type ManagedRole = 'TEACHER' | 'STUDENT';
export type SchoolType = 'PRIMARY' | 'SECONDARY' | 'TERTIARY';

/** A teacher or student account as the console lists and edits it. */
export type AdminUser = {
  id: string;
  title: Title | null;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string;
  gender: Gender | null;
  /** Null when the account has no registered school. */
  schoolId: string | null;
  school: SchoolRef | null;
  className: string;
  headshotUrl: string | null;
  role: Role;
  createdAt: string;
};

export type AdminUserPage = {
  items: AdminUser[];
  total: number;
  hasMore: boolean;
};

export type School = {
  id: string;
  name: string;
  location: string;
  type: SchoolType;
  contact: string;
  createdAt: string;
  updatedAt: string;
};

export type SchoolPage = {
  items: School[];
  total: number;
  hasMore: boolean;
};

export type WeeklySignups = {
  /** The Monday the week starts on, as YYYY-MM-DD (Kampala time). */
  weekStart: string;
  students: number;
  teachers: number;
};

export type AdminStats = {
  studentCount: number;
  teacherCount: number;
  schoolCount: number;
  /** The last 8 weeks, oldest first; the last entry is the current week. */
  weeklySignups: WeeklySignups[];
};

export type AdminStatsQueryData = { adminStats: AdminStats };

export type AdminUsersQueryVariables = {
  role: ManagedRole;
  search?: string;
  limit?: number;
  offset?: number;
};
export type AdminUsersQueryData = { adminUsers: AdminUserPage };

export type SchoolsQueryVariables = {
  search?: string;
  type?: SchoolType;
  limit?: number;
  offset?: number;
};
export type SchoolsQueryData = { schools: SchoolPage };

/** Partial: only the fields sent are written. */
export type AdminUpdateUserInput = {
  title?: Title;
  firstName?: string;
  lastName?: string;
  gender?: Gender;
  /** A pick from `schools`. */
  schoolId?: string;
  className?: string;
  phoneNumber?: string;
  email?: string;
};
export type AdminUpdateUserMutationVariables = {
  id: string;
  input: AdminUpdateUserInput;
};
export type AdminUpdateUserMutationData = { adminUpdateUser: AdminUser };

export type AdminDeleteUserMutationVariables = { id: string };
export type AdminDeleteUserMutationData = { adminDeleteUser: MessagePayload };

export type SchoolInput = {
  name: string;
  location: string;
  type: SchoolType;
  contact: string;
};
export type CreateSchoolMutationVariables = { input: SchoolInput };
export type CreateSchoolMutationData = { createSchool: School };
export type UpdateSchoolMutationVariables = { id: string; input: SchoolInput };
export type UpdateSchoolMutationData = { updateSchool: School };
export type DeleteSchoolMutationVariables = { id: string };
export type DeleteSchoolMutationData = { deleteSchool: MessagePayload };

/* ---------- Live classes ---------- */

export type LiveProvider = 'GOOGLE_MEET' | 'ZOOM' | 'YOUTUBE';

export type LiveClass = {
  id: string;
  topic: string;
  description: string | null;
  startsAt: string;
  endsAt: string;
  /** Null until the tutor adds a link. */
  provider: LiveProvider | null;
  subject: Pick<Subject, 'id' | 'name' | 'className'>;
  tutor: {
    id: string;
    title: Title | null;
    firstName: string;
    lastName: string;
    schoolName: string | null;
  };
};

export type LiveClassPage = {
  items: LiveClass[];
  total: number;
  hasMore: boolean;
};

export type LiveClassesQueryVariables = { limit?: number; offset?: number };
export type LiveClassesQueryData = { liveClasses: LiveClassPage };

export type DeleteLiveSessionMutationVariables = { id: string };
export type DeleteLiveSessionMutationData = {
  deleteLiveSession: MessagePayload;
};
