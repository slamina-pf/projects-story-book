/**
 * Color palette: copied from Bootstrap 6 (v6.0.0-alpha.2)
 * https://getbootstrap.com/docs/6.0/customize/color/
 *
 * This file is the single source of truth. `src/styles/colors.css` is generated from it:
 *   npm run tokens:colors
 *
 * Every color has 13 shades. 500 is the base hue below; lighter shades mix it with white,
 * darker shades mix it with black, using `color-mix(in oklch, …)` exactly like Bootstrap.
 * Shade names follow Tailwind's style (25, 50, … 975) rather than Bootstrap's (025, 050, …).
 */

/** Base (500) value of every palette color, in Bootstrap's order. */
export const baseColors = {
  blue: 'oklch(60% 0.24 240)',
  indigo: 'oklch(56% 0.26 288)',
  violet: 'oklch(56% 0.24 300)',
  purple: 'oklch(56% 0.24 320)',
  pink: 'oklch(60% 0.22 4)',
  red: 'oklch(60% 0.22 20)',
  orange: 'oklch(70% 0.22 52)',
  amber: 'oklch(79% 0.2 78)',
  yellow: 'oklch(88% 0.24 88)',
  lime: 'oklch(65% 0.24 135)',
  green: 'oklch(64% 0.22 160)',
  teal: 'oklch(68% 0.22 190)',
  cyan: 'oklch(69% 0.22 220)',
  brown: 'oklch(60% 0.12 54)',
  gray: 'oklch(60% 0.02 245)',
  pewter: 'oklch(65% 0.01 290)'
} as const;

export type ColorName = keyof typeof baseColors;

export const colorNames = Object.keys(baseColors) as ColorName[];

/** Shades lighter than the base: percentage of white mixed in. */
export const tintMix = { 25: 94, 50: 90, 100: 80, 200: 60, 300: 40, 400: 20 } as const;

/**
 * Shades darker than the base: percentage of black mixed in.
 * Note: Bootstrap's docs show 88% for 975 in one sample, but its Sass map ($color-shades) says 76%; we follow the Sass map.
 */
export const shadeMix = { 600: 16, 700: 32, 800: 48, 900: 64, 950: 70, 975: 76 } as const;

export const colorStops = [25, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950, 975] as const;

export type ColorStop = (typeof colorStops)[number];

export const colorMixSpace = 'oklch';

/** The CSS custom property Tailwind exposes for a palette color, e.g. `--color-blue-500`. */
export const colorVar = (name: ColorName, stop: ColorStop) => `--color-${name}-${stop}`;

/** The CSS value (as written in colors.css) for a palette color. */
export const colorValue = (name: ColorName, stop: ColorStop): string => {
  if (stop === 500) return baseColors[name];
  const base = `var(${colorVar(name, 500)})`;
  if (stop in tintMix) {
    return `color-mix(in ${colorMixSpace}, var(--color-white) ${tintMix[stop as keyof typeof tintMix]}%, ${base})`;
  }
  return `color-mix(in ${colorMixSpace}, var(--color-black) ${shadeMix[stop as keyof typeof shadeMix]}%, ${base})`;
};
