/**
 * Design tokens for the admin console, kept in step with the RoundTutor
 * mobile apps (`roundtutor-tr/src/constants/theme.ts`) so the three surfaces
 * read as one product. The values are mirrored into CSS custom properties in
 * `src/app/globals.css`; import from here when a token is needed in TypeScript
 * (chart colours, inline styles) rather than in a class name.
 */

export const Colors = {
  light: {
    text: '#171A1C',
    textSecondary: '#565E6C',
    background: '#F6F7F9',
    surface: '#FFFFFF',
    surfaceElement: '#EFF1F4',
    surfaceSelected: '#E1E4EA',
    accent: '#FBD9E5',
    accentActive: '#F44B87',
    accentInk: '#6B1B3C',
    border: '#E2E5EA',
  },
  dark: {
    text: '#FFFFFF',
    textSecondary: '#A3ABB8',
    background: '#101315',
    surface: '#171A1C',
    surfaceElement: '#21262A',
    surfaceSelected: '#2D333A',
    accent: '#FBD9E5',
    accentActive: '#F44B87',
    accentInk: '#6B1B3C',
    border: '#333A42',
  },
} as const;

/**
 * Status ink, mirrored into `--rt-success` / `--rt-warning` / `--rt-danger`.
 * Deliberately not the brand accent: pink means "this is the action you can
 * take", so it must not also mean "this needs attention". Each step is chosen
 * to carry small text on its own surface — the raw `StatusColors` below are
 * badge fills and are too light on white for body copy.
 */
export const StatusInk = {
  light: { success: '#15803D', warning: '#8A5B12', danger: '#B91C1C' },
  dark: { success: '#69CD8E', warning: '#E0B060', danger: '#F08A8A' },
} as const;

/** Status colours, shared by cash-request and payment badges. */
export const StatusColors = {
  pending: '#B7791F',
  processing: '#2563EB',
  approved: '#2563EB',
  completed: '#15803D',
  rejected: '#B91C1C',
  failed: '#B91C1C',
  cancelled: '#565E6C',
} as const;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const MaxContentWidth = 1280;
