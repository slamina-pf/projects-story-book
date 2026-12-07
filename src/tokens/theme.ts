/**
 * Theme tokens: copied from Bootstrap 6 (v6.0.0-alpha.2)
 * https://getbootstrap.com/docs/6.0/customize/theme/
 *
 * Bootstrap is only the source of the *values*: everything is transformed to Tailwind. Each theme
 * color × role becomes a Tailwind theme variable in the `--color-*` namespace, so Tailwind generates
 * utilities for it:
 *
 *   Bootstrap                    Tailwind variable                  Utilities
 *   --bs-primary-base        →   --color-primary                    bg-primary, text-primary, …
 *   --bs-primary-fg          →   --color-primary-fg                 text-primary-fg
 *   --bs-primary-bg-subtle   →   --color-primary-bg-subtle          bg-primary-bg-subtle
 *   --bs-primary-border      →   --color-primary-border             border-primary-border
 *   --bs-primary-focus-ring  →   --color-primary-focus-ring         outline-primary-focus-ring
 *   body background / text   →   --color-background / -foreground   bg-background, text-foreground
 *
 * Light values are the Tailwind theme defaults; dark values override the same variables under the
 * `.dark` class (set on <html> by ThemeProvider, the same class Tailwind's `dark:` variant uses).
 * `data-theme="light"` / `data-theme="dark"` forces a mode for one subtree.
 *
 * `src/styles/theme.css` is generated from this file:
 *   npm run tokens:theme
 */
import type { ColorName, ColorStop } from './colors';

/** A palette color, e.g. `blue-600`, or white/black. */
export type PaletteRef = `${ColorName}-${ColorStop}` | 'white' | 'black';

/** A mix of a palette color with another palette color or with the page background. */
export interface MixValue {
  mix: PaletteRef;
  amount: number;
  with: PaletteRef | 'background';
}

export type ThemeValue = PaletteRef | MixValue;

/** A value that is the same in both modes, or differs per mode. */
export type ModeValue = ThemeValue | { light: ThemeValue; dark: ThemeValue };

export const themeRoles = [
  'base',
  'fg',
  'fg-emphasis',
  'bg',
  'bg-subtle',
  'bg-muted',
  'border',
  'focus-ring',
  'contrast'
] as const;

export type ThemeRole = (typeof themeRoles)[number];

/** What each role is for, from Bootstrap's theme docs. */
export const roleDescriptions: Record<ThemeRole, string> = {
  base: 'The raw theme color, the same in both modes',
  fg: 'Text and icons on body or subtle backgrounds',
  'fg-emphasis': 'Higher-contrast text, used on muted backgrounds',
  bg: 'Solid fills (buttons, badges)',
  'bg-subtle': 'Light tinted surfaces (alerts, callouts)',
  'bg-muted': 'Slightly stronger tint, often used for disabled states',
  border: 'Borders, paired with subtle backgrounds',
  'focus-ring': 'Focus outlines, mixed with the body background',
  contrast: 'Text on top of bg (the solid fill)'
};

export type ThemeColorName = 'primary' | 'accent' | 'success' | 'danger' | 'warning' | 'info' | 'inverse' | 'secondary';

export interface ThemeColorDef {
  /** Palette color the theme color is built from */
  color: ColorName;
  description: string;
  roles: Record<ThemeRole, ModeValue>;
}

const ld = (light: ThemeValue, dark: ThemeValue) => ({ light, dark });
const ring = (mix: PaletteRef, light: number, dark: number, darkMix: PaletteRef = mix) =>
  ld({ mix, amount: light, with: 'background' }, { mix: darkMix, amount: dark, with: 'background' });

/** The standard role recipe Bootstrap uses for most theme colors. */
const standard = (c: ColorName, overrides: Partial<Record<ThemeRole, ModeValue>> = {}): Record<ThemeRole, ModeValue> => ({
  base: `${c}-500`,
  fg: ld(`${c}-600`, `${c}-400`),
  'fg-emphasis': ld(`${c}-800`, `${c}-300`),
  bg: `${c}-500`,
  'bg-subtle': ld(`${c}-100`, `${c}-900`),
  'bg-muted': ld(`${c}-200`, `${c}-800`),
  border: ld(`${c}-300`, `${c}-600`),
  'focus-ring': ring(`${c}-500`, 50, 75),
  contrast: 'white',
  ...overrides
});

export const themeColors: Record<ThemeColorName, ThemeColorDef> = {
  primary: {
    color: 'blue',
    description: 'Main brand color for primary actions',
    roles: standard('blue', { 'fg-emphasis': ld('blue-800', 'blue-200') })
  },
  accent: {
    color: 'indigo',
    description: 'Complementary brand color',
    roles: standard('indigo', { fg: ld('indigo-600', { mix: 'indigo-400', amount: 50, with: 'indigo-300' }) })
  },
  success: {
    color: 'green',
    description: 'Positive actions and successful states',
    roles: standard('green')
  },
  danger: {
    color: 'red',
    description: 'Destructive actions and error states',
    roles: standard('red')
  },
  warning: {
    color: 'yellow',
    description: 'Cautionary messages and states',
    roles: standard('yellow', {
      fg: ld('yellow-700', 'yellow-400'),
      'focus-ring': ring('yellow-500', 50, 85, 'yellow-400'),
      contrast: 'gray-900'
    })
  },
  info: {
    color: 'cyan',
    description: 'Informational messages and neutral states',
    roles: standard('cyan', { contrast: 'gray-900' })
  },
  inverse: {
    color: 'gray',
    description: 'High contrast by inverting foreground and background',
    roles: {
      base: 'gray-900',
      fg: ld('gray-900', 'gray-200'),
      'fg-emphasis': ld('gray-975', 'white'),
      bg: ld('gray-900', 'gray-25'),
      'bg-subtle': ld('gray-100', 'gray-900'),
      'bg-muted': ld('gray-200', 'gray-300'),
      border: ld('gray-400', 'gray-100'),
      'focus-ring': ring('gray-900', 50, 50, 'gray-100'),
      contrast: ld('white', 'gray-900')
    }
  },
  secondary: {
    color: 'gray',
    description: 'Less prominent actions and states',
    roles: {
      base: 'gray-200',
      fg: ld('gray-600', 'gray-400'),
      'fg-emphasis': ld('gray-800', 'gray-200'),
      bg: ld('gray-100', 'gray-600'),
      'bg-subtle': ld('gray-50', 'gray-800'),
      'bg-muted': ld('gray-100', 'gray-700'),
      border: ld('gray-300', 'gray-600'),
      'focus-ring': ring('gray-500', 50, 50, 'gray-300'),
      contrast: ld('gray-900', 'white')
    }
  }
};

export const themeColorNames = Object.keys(themeColors) as ThemeColorName[];

/**
 * Page-level tokens, named the Tailwind way. Each becomes `--color-<name>`:
 *
 *   Bootstrap                 Tailwind                Utilities
 *   --bg-body / --fg-body →   background / foreground bg-background, text-foreground
 *   --fg-1 … --fg-4       →   fg-1 … fg-4             text-fg-1 … text-fg-4 (secondary text levels)
 *   --bg-1 … --bg-4       →   surface-1 … surface-4   bg-surface-1 … bg-surface-4
 *   --border-color        →   border                  border-border, divide-border
 *   --mark-bg             →   mark                    bg-mark
 *   --heading-color       →   heading                 text-heading (used by `prose`)
 *   --link-color / hover  →   link / link-hover       text-link, hover:text-link-hover
 *
 * background/foreground: Bootstrap's dark body is gray-975 / gray-050; we keep white / gray-900
 * and gray-900 / gray-100 to match the Storybook canvas and the existing components.
 * link: Bootstrap uses primary-base (blue-500) in light mode, which is only 3.6:1 on white
 * (fails WCAG AA), so we use primary-fg (blue-600, 5.4:1) like the Button.
 * fg-3 (captions, muted text): Bootstrap's dark value gray-500 is tuned for its gray-975 body; on our
 * gray-900 background it falls below AA, so dark mode uses gray-400 (6.1:1).
 * link-hover: Bootstrap mixes the link color 90% with black, which isn't a palette color; we use
 * the next palette shade instead (blue-700 / dark blue-300).
 */
export const bodyTokens = {
  background: ld('white', 'gray-900'),
  foreground: ld('gray-900', 'gray-100'),
  'fg-1': ld('gray-800', 'gray-200'),
  'fg-2': ld('gray-700', 'gray-300'),
  'fg-3': ld('gray-600', 'gray-400'),
  'fg-4': ld('gray-500', 'gray-600'),
  'surface-1': ld('gray-25', 'gray-950'),
  'surface-2': ld('gray-50', 'gray-900'),
  'surface-3': ld('gray-100', 'gray-800'),
  'surface-4': ld('gray-200', 'gray-700'),
  border: ld('gray-200', 'gray-700'),
  mark: ld('yellow-100', 'yellow-900'),
  heading: ld('gray-900', 'white'),
  link: ld('blue-600', 'blue-400'),
  'link-hover': ld('blue-700', 'blue-300')
} satisfies Record<string, ModeValue>;

export type Mode = 'light' | 'dark';

// --- helpers ------------------------------------------------------------------------------

/** The Tailwind theme variable for a theme color role: `--color-primary` (base) or `--color-primary-<role>`. */
export const themeVar = (name: ThemeColorName, role: ThemeRole) =>
  role === 'base' ? `--color-${name}` : `--color-${name}-${role}`;

/** The Tailwind color name used in utilities, e.g. `primary-bg-subtle` → `bg-primary-bg-subtle`. */
export const themeUtilityColor = (name: ThemeColorName, role: ThemeRole) => themeVar(name, role).slice('--color-'.length);

export const valueFor = (value: ModeValue, mode: Mode): ThemeValue =>
  typeof value === 'object' && 'light' in value ? value[mode] : value;

const paletteCss = (ref: PaletteRef) => `var(--color-${ref})`;

export const toCss = (value: ThemeValue): string =>
  typeof value === 'string'
    ? paletteCss(value)
    : `color-mix(in oklch, ${paletteCss(value.mix)} ${value.amount}%, ${value.with === 'background' ? 'var(--color-background)' : paletteCss(value.with)})`;

/** Human-readable form, e.g. `blue-600` or `blue-500 50% + background`. */
export const toLabel = (value: ThemeValue): string =>
  typeof value === 'string' ? value : `${value.mix} ${value.amount}% + ${value.with}`;
