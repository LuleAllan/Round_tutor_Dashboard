'use client';

import { Monitor, Moon, Sun } from 'lucide-react';

import { useThemeToggle } from '@/hooks/use-theme-toggle';

const LABELS = {
  system: { icon: Monitor, text: 'System theme' },
  light: { icon: Sun, text: 'Light theme' },
  dark: { icon: Moon, text: 'Dark theme' },
} as const;

export function RTThemeToggle() {
  const { choice, cycle } = useThemeToggle();
  const { icon: Icon, text } = LABELS[choice];

  return (
    <button
      type="button"
      onClick={cycle}
      title={text}
      aria-label={`${text}. Click to change.`}
      className="flex size-9 items-center justify-center rounded-lg border border-[var(--rt-border)] bg-[var(--rt-surface)] text-base text-[var(--rt-text-secondary)] transition hover:text-[var(--rt-text)]"
    >
      <Icon size={18} strokeWidth={1.8} aria-hidden />
    </button>
  );
}
