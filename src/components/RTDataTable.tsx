'use client';

import type { ReactNode } from 'react';

import { RTEmptyState } from '@/components/RTEmptyState';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';

export type RTColumn<T> = {
  /** Identifies the column; never shown. */
  key: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  /** Numbers and actions read better against the right edge. */
  align?: 'start' | 'end';
  /** Applied to the header cell and every body cell in the column. */
  className?: string;
};

/**
 * Every list in the console — teachers, students, schools, withdrawals,
 * wallets — is this component with different columns. Written once so the
 * header, the row rhythm, the empty state and the loading state cannot drift
 * apart from page to page.
 *
 * The table itself keeps a minimum width and scrolls inside the card, so a
 * narrow screen never pushes the page sideways.
 */
export function RTDataTable<T>({
  label,
  columns,
  rows,
  rowKey,
  isLoading = false,
  minWidth = '52rem',
  toolbar,
  empty,
  footer,
}: {
  /** Names the card for assistive tech: "Teachers", "Pending withdrawals". */
  label: string;
  columns: RTColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  isLoading?: boolean;
  /** Widest a column set can be squeezed before the table scrolls. */
  minWidth?: string;
  /** Filters, counts and search, above the header row. */
  toolbar?: ReactNode;
  empty: { title: string; description?: string; action?: ReactNode };
  /** Pagination or a "load more" control, under the last row. */
  footer?: ReactNode;
}) {
  const showRows = rows.length > 0;

  return (
    <Card className="gap-0 overflow-hidden py-0" aria-label={label}>
      {toolbar ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
          {toolbar}
        </div>
      ) : null}

      {isLoading && !showRows ? (
        <div className="flex flex-col gap-3 p-5" aria-hidden>
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-12 rounded-lg" />
          ))}
        </div>
      ) : !showRows ? (
        <RTEmptyState
          title={empty.title}
          description={empty.description}
          action={empty.action}
        />
      ) : (
        <div className="rt-scroll-x">
          <Table style={{ minWidth }} aria-busy={isLoading || undefined}>
            <TableHeader>
              <TableRow>
                {columns.map((column) => (
                  <TableHead
                    key={column.key}
                    className={cn(
                      'px-4',
                      column.align === 'end' && 'text-right',
                      column.className,
                    )}
                  >
                    {column.header}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            {/* A page being replaced dims rather than collapsing, so the table
                keeps its height while the next one loads. */}
            <TableBody
              className={cn('transition-opacity', isLoading && 'opacity-60')}
            >
              {rows.map((row) => (
                <TableRow key={rowKey(row)}>
                  {columns.map((column) => (
                    <TableCell
                      key={column.key}
                      className={cn(
                        'px-4 py-3.5',
                        column.align === 'end' && 'text-right',
                        column.className,
                      )}
                    >
                      {column.cell(row)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {footer ? <div className="border-t px-4 py-3">{footer}</div> : null}
    </Card>
  );
}

/** The count line that sits at the left of a table's toolbar. */
export function RTTableCount({ children }: { children: ReactNode }) {
  return <span className="text-[13px] text-muted-foreground">{children}</span>;
}
