/**
 * Typography tokens: values from Bootstrap 6 (v6.0.0-alpha.2), transformed to Tailwind.
 * https://getbootstrap.com/docs/6.0/content/typography/ and scss/_config.scss, scss/_root.scss
 *
 *   Bootstrap                          Tailwind
 *   --body-font-family             →   --font-sans        (font-sans, and the default body font)
 *   --font-mono                    →   --font-mono        (font-mono, code/kbd/pre/samp)
 *   $font-sizes xs … 6xl           →   --text-xs … --text-6xl (+ --line-height)  (text-xs … text-6xl)
 *   --heading-line-height: 1.2     →   --leading-heading  (leading-heading)
 *   --font-weight-*                →   Tailwind's font-* weights already have the same values
 *
 * `src/styles/typography.css` is generated from this file:
 *   npm run tokens:typography
 */

/** Bootstrap's native font stack (it deliberately omits `system-ui`). */
export const fontSans =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', 'Noto Sans', 'Liberation Sans', Arial, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji'";

export const fontMono =
  "ui-monospace, 'SF Mono', SFMono-Regular, Menlo, Monaco, 'Cascadia Mono', Consolas, 'Liberation Mono', monospace";

export const fontSizeNames = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl', '6xl'] as const;
export type FontSizeName = (typeof fontSizeNames)[number];

/** Bootstrap's `$font-sizes`: sizes from `lg` up are fluid (`clamp()`), with their own line-heights. */
export const fontSizes: Record<FontSizeName, { size: string; lineHeight: string }> = {
  xs: { size: '0.75rem', lineHeight: '1.25' },
  sm: { size: '0.875rem', lineHeight: '1.5' },
  md: { size: '1rem', lineHeight: '1.5' },
  lg: { size: 'clamp(1.125rem, 1rem + 0.625vw, 1.25rem)', lineHeight: '1.5' },
  xl: { size: 'clamp(1.5rem, 1.1rem + 0.75vw, 1.75rem)', lineHeight: 'calc(2.5 / 1.75)' },
  '2xl': { size: 'clamp(1.75rem, 1.3rem + 1vw, 2rem)', lineHeight: 'calc(3 / 2.25)' },
  '3xl': { size: 'clamp(2rem, 1.5rem + 1.875vw, 2.5rem)', lineHeight: '1.2' },
  '4xl': { size: 'clamp(2.25rem, 1.75rem + 2.5vw, 3rem)', lineHeight: '1.1' },
  '5xl': { size: 'clamp(3rem, 2rem + 5vw, 4rem)', lineHeight: '1.1' },
  '6xl': { size: 'clamp(3.75rem, 2.5rem + 6.25vw, 5rem)', lineHeight: '1' }
};

/**
 * Tailwind's `text-base` is kept as an alias of Bootstrap's `md` (1rem / 1.5), so both `text-md`
 * and the familiar `text-base` work.
 */
export const baseAlias: FontSizeName = 'md';

/** Bootstrap's `--heading-line-height`. */
export const headingLineHeight = '1.2';

/** Heading sizes (Bootstrap's reboot: `h1, .h1 { font-size: var(--font-size-3xl) }` …). */
export const headingSizes: Record<'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6', FontSizeName> = {
  h1: '3xl',
  h2: '2xl',
  h3: 'xl',
  h4: 'lg',
  h5: 'md',
  h6: 'sm'
};

/**
 * Bootstrap's `.h1` … `.h6` heading classes as Tailwind class recipes: size, medium weight,
 * line-height 1.2, and `margin-bottom: var(--spacer-2)` (0.375rem = `mb-1.5`). Written out in full
 * so Tailwind generates them.
 */
export const headingClasses: Record<keyof typeof headingSizes, string> = {
  h1: 'mb-1.5 text-3xl leading-heading font-medium',
  h2: 'mb-1.5 text-2xl leading-heading font-medium',
  h3: 'mb-1.5 text-xl leading-heading font-medium',
  h4: 'mb-1.5 text-lg leading-heading font-medium',
  h5: 'mb-1.5 text-md leading-heading font-medium',
  h6: 'mb-1.5 text-sm leading-heading font-medium'
};

/** Bootstrap's `--font-weight-*` scale. Tailwind's defaults are identical, so nothing is generated. */
export const fontWeights = { light: 300, normal: 400, medium: 500, semibold: 600, bold: 700 } as const;
