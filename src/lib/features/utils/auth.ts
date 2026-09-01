import type { AuthUser } from '@/gql/type';

const ACCESS_TOKEN_KEY = 'roundtutor.admin.accessToken';

export const graphqlUrl =
  process.env.NEXT_PUBLIC_GRAPHQL_URL ?? 'http://localhost:8000/gql/';

/** Where `/uploads/...` headshot paths resolve against. */
export const apiOrigin = graphqlUrl.replace(/\/gql\/?$/, '');

export const NON_ADMIN_ACCOUNT_MESSAGE =
  'This console is for administrators. Sign in to the RoundTutor app with this account instead.';

/**
 * The token lives in localStorage rather than a cookie: nothing here is
 * server-rendered against the session, so a cookie would only add CSRF
 * surface without buying an SSR read.
 */
export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function saveAccessToken(token: string): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(ACCESS_TOKEN_KEY, token);
}

export function deleteAccessToken(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
}

/**
 * The server has no admin-only sign-in mutation — every role authenticates
 * through the same `signIn`. Teachers and students are turned away here, and
 * every admin-only resolver checks the role again server-side, so this is a
 * courtesy, not the guard.
 */
export function canUseAdminConsole(user: Pick<AuthUser, 'role'>): boolean {
  return user.role === 'ADMIN';
}

/** Turns an Apollo/GraphQL failure into something worth showing a person. */
export function toErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'string' && error.trim()) return error;

  if (error && typeof error === 'object') {
    const candidate = error as {
      graphQLErrors?: { message: string }[];
      networkError?: unknown;
      message?: string;
    };

    const graphQLMessage = candidate.graphQLErrors?.[0]?.message;
    if (graphQLMessage) return graphQLMessage;

    if (candidate.networkError) {
      return `Cannot reach the RoundTutor API at ${graphqlUrl}. Check the backend is running.`;
    }

    if (candidate.message) return candidate.message;
  }

  return fallback;
}
