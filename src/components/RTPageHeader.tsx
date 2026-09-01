import type { ReactNode } from 'react';

export function RTPageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      {/* The title gives way first, so a row of controls beside it stays on
          one line until the screen really is too narrow for both. */}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h1 className="text-2xl font-extrabold tracking-tight text-rt-text">
          {title}
        </h1>
        {description ? (
          <p className="max-w-2xl text-sm text-(--rt-muted)">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      ) : null}
    </header>
  );
}
