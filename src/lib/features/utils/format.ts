import type {
  CashRequestStatus,
  ContentCategory,
  PaymentStatus,
  SchoolRef,
  Title,
} from '@/gql/type';

/**
 * Money arrives as a whole-unit integer in the account currency (UGX has no
 * minor unit), so it is formatted without decimals.
 */
export function formatMoney(amount: number, currency = 'UGX'): string {
  return `${currency} ${amount.toLocaleString('en-US')}`;
}

const COMPACT = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

/**
 * "UGX 12.4M" — for figures read at a glance, where the exact shilling is
 * noise. Anywhere a compact figure is shown, the full one should be a hover or
 * a click away.
 */
export function formatCompactMoney(amount: number, currency = 'UGX'): string {
  return `${currency} ${COMPACT.format(amount)}`;
}

export function formatNumber(value: number): string {
  return value.toLocaleString('en-US');
}

/**
 * "1 view", "2 views". Counts in this console are routinely 0 or 1 — a brand
 * new lesson, a tutor's first subscriber — so an unconditional `s` shows up on
 * screen more often than not.
 */
export function pluralise(
  count: number,
  noun: string,
  plural = `${noun}s`,
): string {
  return `${formatNumber(count)} ${count === 1 ? noun : plural}`;
}

/** Timestamps come back as ISO strings, or occasionally epoch milliseconds. */
export function toDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const numeric = Number(value);
  const date = Number.isFinite(numeric) && value.trim() !== ''
    ? new Date(numeric)
    : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDateTime(value: string | null | undefined): string {
  const date = toDate(value);
  if (!date) return '—';
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDate(value: string | null | undefined): string {
  const date = toDate(value);
  if (!date) return '—';
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/** "3 days ago" — how long a teacher has been waiting on this queue. */
export function formatRelative(value: string | null | undefined): string {
  const date = toDate(value);
  if (!date) return '—';

  const seconds = Math.round((Date.now() - date.getTime()) / 1000);
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ['second', 60],
    ['minute', 60],
    ['hour', 24],
    ['day', 7],
    ['week', 4.35],
    ['month', 12],
    ['year', Number.POSITIVE_INFINITY],
  ];

  const formatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  let remaining = seconds;

  for (const [unit, size] of units) {
    if (Math.abs(remaining) < size) {
      return formatter.format(-Math.round(remaining), unit);
    }
    remaining /= size;
  }

  return formatter.format(-Math.round(remaining), 'year');
}

export function formatDuration(seconds: number | null | undefined): string {
  if (seconds == null) return '—';
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    return `${hours}h ${minutes % 60}m`;
  }
  return `${minutes}m ${String(rest).padStart(2, '0')}s`;
}

const CATEGORY_LABELS: Record<ContentCategory, string> = {
  TOPIC_SHORT: 'Topic Short',
  PAST_PAPER: 'Past paper',
  LIVE: 'Live',
};

export function categoryLabel(category: ContentCategory): string {
  return CATEGORY_LABELS[category] ?? category;
}

export const CONTENT_CATEGORIES: ContentCategory[] = [
  'TOPIC_SHORT',
  'PAST_PAPER',
  'LIVE',
];

const TITLE_LABELS: Record<Title, string> = {
  MR: 'Mr',
  MS: 'Ms',
  MRS: 'Mrs',
};

export function tutorName(person: {
  title?: Title | null;
  firstName: string;
  lastName: string;
}): string {
  const title = person.title ? `${TITLE_LABELS[person.title]} ` : '';
  return `${title}${person.firstName} ${person.lastName}`.trim();
}

/** An account's school, or a stand-in when it has no registered one. */
export function schoolName(account: { school: SchoolRef | null }): string {
  return account.school?.name ?? 'No school';
}

export function initials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

/** Maps a status onto the palette in `constants/theme.ts`. */
export function statusTone(
  status: CashRequestStatus | PaymentStatus,
): 'pending' | 'progress' | 'good' | 'bad' | 'neutral' {
  switch (status) {
    case 'PENDING':
      return 'pending';
    case 'APPROVED':
    case 'PROCESSING':
      return 'progress';
    case 'COMPLETED':
      return 'good';
    case 'REJECTED':
    case 'FAILED':
      return 'bad';
    default:
      return 'neutral';
  }
}

export function statusLabel(status: string): string {
  return status.charAt(0) + status.slice(1).toLowerCase();
}
