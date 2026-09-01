# RoundTutor Admin

The administrator console for RoundTutor. Next.js (App Router) + Apollo Client
+ Redux Toolkit, talking to the same GraphQL API as the tutor and student Expo
apps in `../roundtutor-tr` and `../roundtutor-std`.

## What it does

| Screen              | Route             | Backed by                                                     |
| ------------------- | ----------------- | ------------------------------------------------------------- |
| Sign in             | `/sign-in`        | `signIn` by email — non-admins are turned away                  |
| Overview            | `/dashboard`      | `health`, `pendingCashRequests`, `tutors`, `contentFeed`       |
| Withdrawals         | `/cash-requests`  | `pendingCashRequests`, `approveCashRequest`, `rejectCashRequest`, `payout` |
| Tutors              | `/tutors`, `/tutors/[id]` | `tutors`, `tutor`, `tutorContent`                     |
| Lessons             | `/content`, `/content/[id]` | `contentFeed`, `content`, `createVideoPlaybackUrl`  |
| Settings            | `/settings`       | `me`, `updateProfile`, `changePassword`, `health`              |
| Terms of Service    | `/terms`          | Static and public, no sign-in                                  |
| Privacy Policy      | `/privacy`        | Static and public, no sign-in                                  |

Reviewing withdrawals is the only thing this console can do that no other
client can: `pendingCashRequests`, `approveCashRequest` and `rejectCashRequest`
are the API's three admin-only operations. Everything else is read through the
queries the student app uses, which an admin token is allowed to call.

**Not available yet**: the API has no query for listing students and none for
platform-wide revenue, so the console shows neither. The tutor and subscription
figures on the overview are summed from the page of tutors that has been
loaded, and the screen says so rather than passing a partial count off as a
total.

## Running it

```bash
npm install
npm run dev
```

Point it at the API by setting `NEXT_PUBLIC_GRAPHQL_URL` in `.env.local`
(default `http://localhost:8000/gql/`). If the backend is on another machine,
use its LAN IP — the same rule the Expo apps follow.

`npm run build` · `npm run lint` · `npm run typecheck`.

## Signing in by email

`SignInInput` takes either `phoneNumber` or `email` and needs exactly one. The
console sends `email`, because an administrator has no reason to be identified
by a handset number; the Expo apps keep sending `phoneNumber` and were not
changed. Sending both uses the phone number, so an older client that starts
sending both cannot change which account it reaches.

## You need an admin account first

`SignUpRole` deliberately excludes `ADMIN`, so no admin can be created through
the API. Seed one from the backend:

```bash
npx tsx scripts/create-admin.ts --phone +256700000000 --email admin@example.com --password 'a-long-password' --first Ada --last Byron
```

The script refuses to convert an existing teacher or student account unless you
pass `--promote`. It always writes `title` and `gender`, because `UserProfile`
declares both non-nullable while the database columns are optional — an account
missing either makes `me` fail and locks the console out of every screen.

## Appearance preferences

Theme and sidebar width are both "stamp an attribute on `<html>`, remember it
in localStorage" preferences, so they share
[`createHtmlPreference`](src/hooks/create-html-preference.ts). The stored value
is read with `useSyncExternalStore` — another tab can change it — and each
preference ships a small script that the root layout inlines into `<head>`, so
a collapsed rail or a dark theme is already correct on the first paint instead
of flashing the default.

The collapsed rail is pure CSS keyed off `[data-sidebar="mini"]`, scoped to the
`lg` breakpoint: below that the rail is an off-canvas drawer, where icon-only
would only make it harder to use.

## How it is put together

```
src/
  app/
    sign-in/             unauthenticated
    (legal)/             public: terms/  privacy/
    (console)/           everything behind RTAuthGate + RTAppShell
      dashboard/  cash-requests/  tutors/[id]/  content/[id]/  settings/
  components/            shared UI, all prefixed RT*
  constants/theme.ts     design tokens, mirrored into globals.css
  gql/                   queries.ts, mutations.ts, type.ts
  hooks/                 use-debounced-value, use-payout-poll,
                         create-html-preference + use-theme-toggle / use-sidebar-mode
  lib/
    apollo-client.ts     HttpLink + auth header from localStorage
    store.ts  hooks.ts  providers.tsx
    features/
      slices/            auth, cashRequests, content, profile, tutors
      action/            createAsyncThunk wrappers over Apollo
      utils/             auth.ts, format.ts, cn.ts
```

Apollo is the transport; Redux Toolkit holds the state. Every server call goes
through a thunk in `lib/features/action/`, so a screen reads its data with
`useAppSelector` and never touches Apollo directly — the same split the Expo
apps use.

The auth gate reads the stored token, then asks `me` whether it is still valid
and still an admin's. The token is never trusted for the role: an account can
be demoted after its token was issued, and every admin-only resolver checks
again server-side.
