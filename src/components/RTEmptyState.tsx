import { Inbox } from 'lucide-react';
import type { ReactNode } from 'react';

export function RTEmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
      <span
        aria-hidden
        className="mb-2 flex size-11 items-center justify-center rounded-full bg-[var(--rt-surface-element)] text-[var(--rt-text-secondary)]"
      >
        <Inbox size={20} strokeWidth={1.8} />
      </span>
      <p className="text-base font-bold text-[var(--rt-text)]">{title}</p>
      {description ? (
        <p className="max-w-sm text-sm text-[var(--rt-muted)]">{description}</p>
      ) : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}
