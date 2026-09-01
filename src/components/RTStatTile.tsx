import type { ReactNode } from 'react';

/**
 * A figure and its label. Tiles are packed a different number to a row on each
 * page — five across on the dashboard, four on Finances — so rather than take a
 * size prop the tile is a container and its type steps down with the column it
 * lands in. That keeps a long money value like `UGX 12,345,678` on one line in
 * a narrow column without shrinking the figure on pages with room to spare.
 */
export function RTStatTile({
  label,
  value,
  detail,
  tone = 'default',
}: {
  label: string;
  value: ReactNode;
  detail?: ReactNode;
  tone?: 'default' | 'attention';
}) {
  return (
    <div className="rt-card @container flex flex-col gap-1 p-4 @[15rem]:p-5">
      <span className="text-[11px] font-semibold tracking-wide text-[var(--rt-muted)] uppercase @[15rem]:text-[13px]">
        {label}
      </span>
      <span
        className={`rt-numeric text-lg font-extrabold @[12rem]:text-xl @[15rem]:text-2xl @[19rem]:text-3xl ${
          tone === 'attention'
            ? 'text-[var(--rt-warning)]'
            : 'text-[var(--rt-text)]'
        }`}
      >
        {value}
      </span>
      {detail ? (
        <span className="text-[12px] text-[var(--rt-muted)] @[15rem]:text-[13px]">
          {detail}
        </span>
      ) : null}
    </div>
  );
}
