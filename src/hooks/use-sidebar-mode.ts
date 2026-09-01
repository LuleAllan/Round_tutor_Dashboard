'use client';

import { createHtmlPreference } from '@/hooks/create-html-preference';

export type SidebarMode = 'expanded' | 'mini';

/**
 * Collapses the desktop rail to icons only. It is stamped on `<html>` rather
 * than held in the shell, so the widths and label visibility are pure CSS in
 * globals.css and are correct on the very first paint — a rail that renders
 * wide and then snaps narrow on every reload reads as a bug.
 */
const preference = createHtmlPreference<SidebarMode>({
  storageKey: 'roundtutor.admin.sidebar',
  attribute: 'data-sidebar',
  values: ['expanded', 'mini'],
});

export const SIDEBAR_BOOTSTRAP_SCRIPT = preference.bootstrapScript;

export function useSidebarMode() {
  const { value, cycle } = preference.usePreference();
  return { mode: value, isMini: value === 'mini', toggle: cycle };
}
