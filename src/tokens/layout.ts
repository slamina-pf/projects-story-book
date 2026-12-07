/**
 * Layout tokens: values from Bootstrap 6 (v6.0.0-alpha.2), transformed to Tailwind.
 * https://getbootstrap.com/docs/6.0/layout/
 *
 * Bootstrap is only the source of the values:
 *   - breakpoints        → Tailwind `--breakpoint-*` theme variables (the `sm:` … `2xl:` variants)
 *   - container widths   → Tailwind's `container` utility (extended with Bootstrap's max-widths)
 *   - grid / gutters     → Tailwind's own CSS grid and gap utilities (no custom CSS)
 *
 * `src/styles/layout.css` is generated from this file:
 *   npm run tokens:layout
 */

export const breakpointNames = ['sm', 'md', 'lg', 'xl', '2xl'] as const;
export type BreakpointName = (typeof breakpointNames)[number];

/** Minimum viewport width (px) of each breakpoint. `xs` is everything below `sm`. */
export const breakpoints: Record<BreakpointName, number> = {
  sm: 576,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536
};

/** Bootstrap's human names for each tier (xs has no class infix / Tailwind variant). */
export const breakpointLabels: Record<'xs' | BreakpointName, string> = {
  xs: 'Extra small',
  sm: 'Small',
  md: 'Medium',
  lg: 'Large',
  xl: 'Extra large',
  '2xl': 'Extra extra large'
};

/** `container` max-width (px) from each breakpoint up. Below `sm` the container is 100% wide. */
export const containerMaxWidths: Record<BreakpointName, number> = {
  sm: 540,
  md: 720,
  lg: 960,
  xl: 1200,
  '2xl': 1440
};

/**
 * Horizontal padding of `container`. Bootstrap 6's docs don't state `$container-padding-x`;
 * we use half the default gutter (0.75rem), as Bootstrap 5 did. Tailwind equivalent: `px-3`.
 */
export const containerPaddingX = '0.75rem';

export const gridColumns = 12;

/** Default gutter (Bootstrap `$grid-gutter-x`). Tailwind equivalent: `gap-6`. */
export const defaultGutter = '1.5rem';

/** Bootstrap 6 spacer scale (used by the `g-*` / `gx-*` / `gy-*` gutter classes), in rem. */
export const spacers = {
  0: 0,
  1: 0.25,
  2: 0.375,
  3: 0.5,
  4: 0.75,
  5: 1,
  6: 1.25,
  7: 1.5,
  8: 1.75,
  9: 2,
  10: 2.25,
  11: 2.5,
  12: 3
} as const;

export type SpacerKey = keyof typeof spacers;

export const spacerKeys = Object.keys(spacers).map(Number) as SpacerKey[];

/** Tailwind's spacing unit: `gap-1` = 0.25rem. */
export const tailwindSpacingUnit = 0.25;

/** The Tailwind spacing step for a Bootstrap spacer, e.g. 3 (0.5rem) → "2", 2 (0.375rem) → "1.5". */
export const tailwindSpacing = (key: SpacerKey) => String(spacers[key] / tailwindSpacingUnit);

/** Bootstrap gutter class → Tailwind class: `g-3` → `gap-2`, `gx-3` → `gap-x-2`, `gy-3` → `gap-y-2`. */
export const gutterClass = (key: SpacerKey, axis: '' | 'x' | 'y' = '') =>
  `gap-${axis ? `${axis}-` : ''}${tailwindSpacing(key)}`;

export const pxToRem = (px: number) => `${px / 16}rem`;
