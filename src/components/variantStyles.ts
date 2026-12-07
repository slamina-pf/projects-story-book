/*
 * Theme-color styles shared by Button, Badge, Alert, Menu and InputGroupButton (Bootstrap 6's
 * `.theme-{color}` + style modifiers), written out in full so Tailwind generates every class.
 *
 * Bootstrap 6 derives each style from the Theme tokens:
 *   solid   = bg + contrast text          outline = fg text + border, solid on hover
 *   subtle  = fg text on bg-subtle        text    = fg text, bg-subtle on hover
 * Differences, for WCAG AA (see Customize › Theme):
 *   - solid fills use the shade where white text reaches 4.5:1 (blue-600, green-700…), with dark
 *     text on yellow and cyan, instead of Bootstrap's 500 `bg` (white on blue-500 is 3.6:1);
 *   - outline / subtle / text use `fg-emphasis` instead of `fg` (warning's `fg`, yellow-700, is
 *     under 3:1 on white).
 */

export const themeVariants = ['primary', 'accent', 'secondary', 'success', 'danger', 'warning', 'info', 'inverse'] as const;

export type ThemeVariant = (typeof themeVariants)[number];

export type Appearance = 'solid' | 'outline' | 'subtle' | 'text';

export const solidClasses: Record<ThemeVariant, string> = {
  primary: 'border-transparent bg-blue-600 text-white hover:bg-blue-700',
  accent: 'border-transparent bg-indigo-600 text-white hover:bg-indigo-700',
  secondary: 'border-transparent bg-gray-100 text-gray-900 hover:bg-gray-200 dark:bg-gray-600 dark:text-white dark:hover:bg-gray-500',
  success: 'border-transparent bg-green-700 text-white hover:bg-green-800',
  danger: 'border-transparent bg-red-600 text-white hover:bg-red-700',
  warning: 'border-transparent bg-yellow-500 text-gray-900 hover:bg-yellow-600',
  info: 'border-transparent bg-cyan-500 text-gray-900 hover:bg-cyan-600',
  inverse: 'border-transparent bg-gray-900 text-white hover:bg-gray-800 dark:bg-gray-25 dark:text-gray-900 dark:hover:bg-gray-100'
};

export const outlineClasses: Record<ThemeVariant, string> = {
  primary: 'border-primary-border bg-transparent text-primary-fg-emphasis hover:border-blue-600 hover:bg-blue-600 hover:text-white',
  accent: 'border-accent-border bg-transparent text-accent-fg-emphasis hover:border-indigo-600 hover:bg-indigo-600 hover:text-white',
  secondary:
    'border-secondary-border bg-transparent text-secondary-fg-emphasis hover:border-gray-100 hover:bg-gray-100 hover:text-gray-900 dark:hover:border-gray-600 dark:hover:bg-gray-600 dark:hover:text-white',
  success: 'border-success-border bg-transparent text-success-fg-emphasis hover:border-green-700 hover:bg-green-700 hover:text-white',
  danger: 'border-danger-border bg-transparent text-danger-fg-emphasis hover:border-red-600 hover:bg-red-600 hover:text-white',
  warning: 'border-warning-border bg-transparent text-warning-fg-emphasis hover:border-yellow-500 hover:bg-yellow-500 hover:text-gray-900',
  info: 'border-info-border bg-transparent text-info-fg-emphasis hover:border-cyan-500 hover:bg-cyan-500 hover:text-gray-900',
  inverse:
    'border-inverse-border bg-transparent text-inverse-fg-emphasis hover:border-gray-900 hover:bg-gray-900 hover:text-white dark:hover:border-gray-25 dark:hover:bg-gray-25 dark:hover:text-gray-900'
};

export const subtleClasses: Record<ThemeVariant, string> = {
  primary: 'border-transparent bg-primary-bg-subtle text-primary-fg-emphasis hover:bg-primary-bg-muted',
  accent: 'border-transparent bg-accent-bg-subtle text-accent-fg-emphasis hover:bg-accent-bg-muted',
  secondary: 'border-transparent bg-secondary-bg-subtle text-secondary-fg-emphasis hover:bg-secondary-bg-muted',
  success: 'border-transparent bg-success-bg-subtle text-success-fg-emphasis hover:bg-success-bg-muted',
  danger: 'border-transparent bg-danger-bg-subtle text-danger-fg-emphasis hover:bg-danger-bg-muted',
  warning: 'border-transparent bg-warning-bg-subtle text-warning-fg-emphasis hover:bg-warning-bg-muted',
  info: 'border-transparent bg-info-bg-subtle text-info-fg-emphasis hover:bg-info-bg-muted',
  inverse: 'border-transparent bg-inverse-bg-subtle text-inverse-fg-emphasis hover:bg-inverse-bg-muted'
};

export const textClasses: Record<ThemeVariant, string> = {
  primary: 'border-transparent bg-transparent text-primary-fg-emphasis hover:bg-primary-bg-subtle',
  accent: 'border-transparent bg-transparent text-accent-fg-emphasis hover:bg-accent-bg-subtle',
  secondary: 'border-transparent bg-transparent text-secondary-fg-emphasis hover:bg-secondary-bg-subtle',
  success: 'border-transparent bg-transparent text-success-fg-emphasis hover:bg-success-bg-subtle',
  danger: 'border-transparent bg-transparent text-danger-fg-emphasis hover:bg-danger-bg-subtle',
  warning: 'border-transparent bg-transparent text-warning-fg-emphasis hover:bg-warning-bg-subtle',
  info: 'border-transparent bg-transparent text-info-fg-emphasis hover:bg-info-bg-subtle',
  inverse: 'border-transparent bg-transparent text-inverse-fg-emphasis hover:bg-inverse-bg-subtle'
};

export const appearanceClasses: Record<Appearance, Record<ThemeVariant, string>> = {
  solid: solidClasses,
  outline: outlineClasses,
  subtle: subtleClasses,
  text: textClasses
};

/**
 * Static (non-interactive) versions for Badge and Alert: the same colors without hover states.
 * Bootstrap's subtle surface: bg-subtle + border; text in fg-emphasis.
 */
export const staticSolidClasses: Record<ThemeVariant, string> = {
  primary: 'border-transparent bg-blue-600 text-white',
  accent: 'border-transparent bg-indigo-600 text-white',
  secondary: 'border-transparent bg-gray-100 text-gray-900 dark:bg-gray-600 dark:text-white',
  success: 'border-transparent bg-green-700 text-white',
  danger: 'border-transparent bg-red-600 text-white',
  warning: 'border-transparent bg-yellow-500 text-gray-900',
  info: 'border-transparent bg-cyan-500 text-gray-900',
  inverse: 'border-transparent bg-gray-900 text-white dark:bg-gray-25 dark:text-gray-900'
};

export const staticSubtleClasses: Record<ThemeVariant, string> = {
  primary: 'border-primary-border bg-primary-bg-subtle text-primary-fg-emphasis',
  accent: 'border-accent-border bg-accent-bg-subtle text-accent-fg-emphasis',
  secondary: 'border-secondary-border bg-secondary-bg-subtle text-secondary-fg-emphasis',
  success: 'border-success-border bg-success-bg-subtle text-success-fg-emphasis',
  danger: 'border-danger-border bg-danger-bg-subtle text-danger-fg-emphasis',
  warning: 'border-warning-border bg-warning-bg-subtle text-warning-fg-emphasis',
  info: 'border-info-border bg-info-bg-subtle text-info-fg-emphasis',
  inverse: 'border-inverse-border bg-inverse-bg-subtle text-inverse-fg-emphasis'
};

export const staticOutlineClasses: Record<ThemeVariant, string> = {
  primary: 'border-primary-border bg-transparent text-primary-fg-emphasis',
  accent: 'border-accent-border bg-transparent text-accent-fg-emphasis',
  secondary: 'border-secondary-border bg-transparent text-secondary-fg-emphasis',
  success: 'border-success-border bg-transparent text-success-fg-emphasis',
  danger: 'border-danger-border bg-transparent text-danger-fg-emphasis',
  warning: 'border-warning-border bg-transparent text-warning-fg-emphasis',
  info: 'border-info-border bg-transparent text-info-fg-emphasis',
  inverse: 'border-inverse-border bg-transparent text-inverse-fg-emphasis'
};

/** Shared focus ring for interactive components (Bootstrap: focus ring, offset 1px; solid primary-fg for contrast). */
export const focusRingClasses = 'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-fg';

/** Button metrics (Bootstrap --btn-input-*; xs only exists for buttons). */
export type ButtonSize = 'xsmall' | 'small' | 'medium' | 'large';

export const buttonSizeClasses: Record<ButtonSize, string> = {
  xsmall: 'min-h-6 gap-1 px-2 py-0.5 text-xs rounded-lg',
  small: 'min-h-8 gap-1.5 px-2.5 py-1 text-sm rounded-lg',
  medium: 'min-h-[2.375rem] gap-1.5 px-3 py-1.5 text-md rounded-lg',
  large: 'min-h-11 gap-1.5 px-4 py-2 text-md rounded-xl'
};

/** Base classes of every button-like element (Button, Menu trigger). */
export const buttonBaseClasses =
  'relative inline-flex shrink-0 cursor-pointer items-center justify-center border font-sans font-normal whitespace-nowrap no-underline select-none transition-[color,background-color,border-color,box-shadow] duration-150 ease-in-out';
