'use client';

import type { ComponentProps } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md';

/**
 * The console's names for shadcn's button variants. Screens keep asking for
 * "primary" and "danger"; which shadcn variant draws them is decided here.
 */
const VARIANTS = {
  primary: 'default',
  secondary: 'outline',
  ghost: 'ghost',
  danger: 'destructive',
} as const;

const SIZES: Record<Size, string> = {
  sm: 'h-8 px-3 text-[13px]',
  md: 'h-10 px-4 text-sm',
};

type Props = Omit<ComponentProps<typeof Button>, 'variant' | 'size'> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
};

export function RTButton({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...rest
}: Props) {
  return (
    <Button
      type={type}
      variant={VARIANTS[variant]}
      {...rest}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn('gap-2 font-semibold', SIZES[size], className)}
    >
      {loading ? (
        <span
          aria-hidden
          className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      ) : null}
      {children}
    </Button>
  );
}
