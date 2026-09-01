'use client';

import { createHtmlPreference } from '@/hooks/create-html-preference';

export type ThemeChoice = 'system' | 'light' | 'dark';

// "system" is the default, so it is the absence of `data-theme` — which is
// exactly what the token blocks in globals.css assume.
const preference = createHtmlPreference<ThemeChoice>({
  storageKey: 'roundtutor.admin.theme',
  attribute: 'data-theme',
  values: ['system', 'light', 'dark'],
});

export const THEME_BOOTSTRAP_SCRIPT = preference.bootstrapScript;

export function useThemeToggle() {
  const { value, cycle } = preference.usePreference();
  return { choice: value, cycle };
}
