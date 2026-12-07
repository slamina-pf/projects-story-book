import { themeUtilityColor, type ThemeColorName, type ThemeRole } from '../../tokens/theme';

/** The Tailwind utility prefix each role is normally used with. */
export const rolePrefix: Record<ThemeRole, 'bg' | 'text' | 'border' | 'outline'> = {
  base: 'bg',
  fg: 'text',
  'fg-emphasis': 'text',
  bg: 'bg',
  'bg-subtle': 'bg',
  'bg-muted': 'bg',
  border: 'border',
  'focus-ring': 'outline',
  contrast: 'text'
};

/** The typical Tailwind class for a role, e.g. `text-primary-fg` or `bg-primary-bg-subtle` (display only). */
export const roleUtility = (name: ThemeColorName, role: ThemeRole) => `${rolePrefix[role]}-${themeUtilityColor(name, role)}`;

/**
 * Tailwind only generates classes it can find written out in full, so the example classes for
 * every theme color are listed literally here (never built with string interpolation).
 */
export const themeExamples: Record<ThemeColorName, { solid: string; subtle: string; muted: string; text: string }> = {
  primary: {
    solid: 'bg-primary-bg text-primary-contrast outline-primary-focus-ring',
    subtle: 'bg-primary-bg-subtle text-primary-fg border-primary-border',
    muted: 'bg-primary-bg-muted text-primary-fg-emphasis',
    text: 'text-primary-fg'
  },
  accent: {
    solid: 'bg-accent-bg text-accent-contrast outline-accent-focus-ring',
    subtle: 'bg-accent-bg-subtle text-accent-fg border-accent-border',
    muted: 'bg-accent-bg-muted text-accent-fg-emphasis',
    text: 'text-accent-fg'
  },
  success: {
    solid: 'bg-success-bg text-success-contrast outline-success-focus-ring',
    subtle: 'bg-success-bg-subtle text-success-fg border-success-border',
    muted: 'bg-success-bg-muted text-success-fg-emphasis',
    text: 'text-success-fg'
  },
  danger: {
    solid: 'bg-danger-bg text-danger-contrast outline-danger-focus-ring',
    subtle: 'bg-danger-bg-subtle text-danger-fg border-danger-border',
    muted: 'bg-danger-bg-muted text-danger-fg-emphasis',
    text: 'text-danger-fg'
  },
  warning: {
    solid: 'bg-warning-bg text-warning-contrast outline-warning-focus-ring',
    subtle: 'bg-warning-bg-subtle text-warning-fg border-warning-border',
    muted: 'bg-warning-bg-muted text-warning-fg-emphasis',
    text: 'text-warning-fg'
  },
  info: {
    solid: 'bg-info-bg text-info-contrast outline-info-focus-ring',
    subtle: 'bg-info-bg-subtle text-info-fg border-info-border',
    muted: 'bg-info-bg-muted text-info-fg-emphasis',
    text: 'text-info-fg'
  },
  inverse: {
    solid: 'bg-inverse-bg text-inverse-contrast outline-inverse-focus-ring',
    subtle: 'bg-inverse-bg-subtle text-inverse-fg border-inverse-border',
    muted: 'bg-inverse-bg-muted text-inverse-fg-emphasis',
    text: 'text-inverse-fg'
  },
  secondary: {
    solid: 'bg-secondary-bg text-secondary-contrast outline-secondary-focus-ring',
    subtle: 'bg-secondary-bg-subtle text-secondary-fg border-secondary-border',
    muted: 'bg-secondary-bg-muted text-secondary-fg-emphasis',
    text: 'text-secondary-fg'
  }
};
