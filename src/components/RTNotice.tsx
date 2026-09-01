import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { cn } from '@/lib/utils';

/**
 * Tones read from the status tokens rather than repeating their hexes, so a
 * notice, a badge and a stat tile all mean the same thing by the same colour.
 */
const TONES = {
  error: {
    className:
      'border-destructive/30 bg-destructive/8 text-destructive *:data-[slot=alert-description]:text-destructive',
    icon: CircleAlert,
  },
  warning: {
    className:
      'border-[var(--rt-warning)]/30 bg-[var(--rt-warning)]/8 text-[var(--rt-warning)] *:data-[slot=alert-description]:text-[var(--rt-warning)]',
    icon: TriangleAlert,
  },
  success: {
    className:
      'border-[var(--rt-success)]/30 bg-[var(--rt-success)]/8 text-[var(--rt-success)] *:data-[slot=alert-description]:text-[var(--rt-success)]',
    icon: CircleCheck,
  },
  info: {
    className: 'bg-muted text-muted-foreground',
    icon: Info,
  },
} as const;

export function RTNotice({
  tone = 'info',
  children,
  action,
}: {
  tone?: keyof typeof TONES;
  children: ReactNode;
  action?: ReactNode;
}) {
  const { className, icon: Icon } = TONES[tone];

  return (
    <Alert
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn('items-center rounded-xl px-4 py-3', className)}
    >
      <Icon aria-hidden />
      <AlertDescription className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <span>{children}</span>
        {action}
      </AlertDescription>
    </Alert>
  );
}
