import type { ReactNode } from 'react';

/** Layout breakpoints (Bootstrap 6 widths: sm 576, md 768, lg 1024, xl 1280, 2xl 1536px). */
export type TableBreakpoint = 'sm' | 'md' | 'lg' | 'xl' | '2xl';

export type TableVariant = 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info';

export interface TableProps {
  /**
   * The table content: `<thead>`, `<tbody>` and `<tfoot>` with their rows. Per-row and per-cell options
   * are data attributes: `data-variant="danger"` (theme color), `data-active` (highlight),
   * `data-divider` on a `<thead>`/`<tbody>`/`<tfoot>` (thicker group separator) and `data-cell="Label"`
   * on each `<td>` (the label shown when the table is stacked).
   */
  children: ReactNode;
  /** Table caption: describes the table for everyone, including screen reader users */
  caption?: ReactNode;
  /** Where the caption sits */
  captionPosition?: 'top' | 'bottom';
  /** Theme color for the whole table (cells, text and borders) */
  variant?: TableVariant;
  /** Zebra-stripe the body rows */
  striped?: boolean;
  /** Zebra-stripe the columns */
  stripedColumns?: boolean;
  /** Highlight body rows on hover */
  hover?: boolean;
  /** Borders on all sides of the table and every cell */
  bordered?: boolean;
  /** No borders at all (also removes group dividers) */
  borderless?: boolean;
  /** Cell padding: `small` halves it */
  size?: 'small' | 'medium';
  /** Vertical alignment of body cells (header cells always sit at the bottom) */
  align?: 'top' | 'middle' | 'bottom';
  /** Scroll horizontally instead of overflowing: always (`true`) or below a breakpoint */
  responsive?: boolean | TableBreakpoint;
  /** Turn rows into stacked blocks when the table's container is narrow: always (`true`) or below a breakpoint width */
  stacked?: boolean | TableBreakpoint;
  /** Card-like frame: rounded translucent border that clips the cells */
  card?: boolean;
}

/*
 * Bootstrap 6 tables (scss/content/_tables.scss), written with Tailwind classes.
 *
 * Like Bootstrap, colors are layered with CSS variables so variants, stripes, hover and active
 * states combine: each cell paints `background-color` (theme bg-subtle or the page background) plus
 * an inset box-shadow "accent layer" (the stripe/hover/active tint). Tints mix the text color into
 * transparent: stripes 5%, hover 7.5%, active 10% (Tailwind's `bg-foreground/5` idea).
 *
 * Every class below is written out in full so Tailwind can generate it.
 */

const baseClasses = [
  'w-full border-collapse font-sans',
  // Bootstrap's --table-* tokens
  '[--table-color:var(--color-foreground)] [--table-bg:var(--color-background)] [--table-border-color:var(--color-border)]',
  // Reset the layered state for nested tables
  '[--table-color-type:initial] [--table-bg-type:initial] [--table-color-state:initial] [--table-bg-state:initial]',
  '[&>:not(caption)>*>*]:[padding:var(--table-py)_var(--table-px)]',
  '[&>:not(caption)>*>*]:[color:var(--table-color-state,var(--table-color-type,var(--t-fg,var(--table-color))))]',
  '[&>:not(caption)>*>*]:[background-color:var(--t-bg-subtle,var(--table-bg))]',
  '[&>:not(caption)>*>*]:[box-shadow:inset_0_0_0_9999px_var(--table-bg-state,var(--table-bg-type,var(--t-bg-subtle,transparent)))]',
  '[&>:not(caption)>*>*]:[border-color:var(--t-border,var(--table-border-color))]',
  '[&>:not(caption)>*]:[border-color:var(--t-border,var(--table-border-color))]',
  '[&>thead]:align-bottom [&>tbody]:[vertical-align:inherit]',
  // data-active on a row or cell (Bootstrap .table-active): 10% tint
  '[&_[data-active]]:[--table-color-state:var(--t-fg,var(--table-color))]',
  '[&_[data-active]]:[--table-bg-state:color-mix(in_srgb,var(--t-fg,var(--table-color))_10%,transparent)]'
].join(' ');

/** Theme colors use the Theme layer: fg-emphasis text on bg-subtle, with the theme border. */
const variantClasses: Record<TableVariant, string> = {
  primary: '[--t-fg:var(--color-primary-fg-emphasis)] [--t-bg-subtle:var(--color-primary-bg-subtle)] [--t-border:var(--color-primary-border)]',
  secondary: '[--t-fg:var(--color-secondary-fg-emphasis)] [--t-bg-subtle:var(--color-secondary-bg-subtle)] [--t-border:var(--color-secondary-border)]',
  success: '[--t-fg:var(--color-success-fg-emphasis)] [--t-bg-subtle:var(--color-success-bg-subtle)] [--t-border:var(--color-success-border)]',
  danger: '[--t-fg:var(--color-danger-fg-emphasis)] [--t-bg-subtle:var(--color-danger-bg-subtle)] [--t-border:var(--color-danger-border)]',
  warning: '[--t-fg:var(--color-warning-fg-emphasis)] [--t-bg-subtle:var(--color-warning-bg-subtle)] [--t-border:var(--color-warning-border)]',
  info: '[--t-fg:var(--color-info-fg-emphasis)] [--t-bg-subtle:var(--color-info-bg-subtle)] [--t-border:var(--color-info-border)]'
};

/** The same theme colors, applied by `data-variant` on any row or cell. */
const dataVariantClasses = [
  '[&_[data-variant=primary]]:[--t-fg:var(--color-primary-fg-emphasis)] [&_[data-variant=primary]]:[--t-bg-subtle:var(--color-primary-bg-subtle)] [&_[data-variant=primary]]:[--t-border:var(--color-primary-border)]',
  '[&_[data-variant=secondary]]:[--t-fg:var(--color-secondary-fg-emphasis)] [&_[data-variant=secondary]]:[--t-bg-subtle:var(--color-secondary-bg-subtle)] [&_[data-variant=secondary]]:[--t-border:var(--color-secondary-border)]',
  '[&_[data-variant=success]]:[--t-fg:var(--color-success-fg-emphasis)] [&_[data-variant=success]]:[--t-bg-subtle:var(--color-success-bg-subtle)] [&_[data-variant=success]]:[--t-border:var(--color-success-border)]',
  '[&_[data-variant=danger]]:[--t-fg:var(--color-danger-fg-emphasis)] [&_[data-variant=danger]]:[--t-bg-subtle:var(--color-danger-bg-subtle)] [&_[data-variant=danger]]:[--t-border:var(--color-danger-border)]',
  '[&_[data-variant=warning]]:[--t-fg:var(--color-warning-fg-emphasis)] [&_[data-variant=warning]]:[--t-bg-subtle:var(--color-warning-bg-subtle)] [&_[data-variant=warning]]:[--t-border:var(--color-warning-border)]',
  '[&_[data-variant=info]]:[--t-fg:var(--color-info-fg-emphasis)] [&_[data-variant=info]]:[--t-bg-subtle:var(--color-info-bg-subtle)] [&_[data-variant=info]]:[--t-border:var(--color-info-border)]'
].join(' ');

const sizeClasses: Record<NonNullable<TableProps['size']>, string> = {
  medium: '[--table-py:0.5rem] [--table-px:0.5rem]',
  small: '[--table-py:0.25rem] [--table-px:0.25rem]'
};

const alignClasses: Record<NonNullable<TableProps['align']>, string> = {
  top: 'align-top',
  middle: 'align-middle',
  bottom: 'align-bottom'
};

const stripedClasses =
  '[&>tbody>tr:nth-of-type(odd)>*]:[--table-color-type:var(--t-fg,var(--table-color))] [&>tbody>tr:nth-of-type(odd)>*]:[--table-bg-type:color-mix(in_srgb,var(--t-fg,var(--table-color))_5%,transparent)]';

const stripedColumnsClasses =
  '[&>:not(caption)>tr>:nth-child(even)]:[--table-color-type:var(--t-fg,var(--table-color))] [&>:not(caption)>tr>:nth-child(even)]:[--table-bg-type:color-mix(in_srgb,var(--t-fg,var(--table-color))_5%,transparent)]';

const hoverClasses =
  '[&>tbody>tr:hover>*]:[--table-color-state:var(--t-fg,var(--table-color))] [&>tbody>tr:hover>*]:[--table-bg-state:color-mix(in_srgb,var(--t-fg,var(--table-color))_7.5%,transparent)]';

const cellBorderClasses = '[&>:not(caption)>*>*]:border-b';
const borderedClasses = '[&>:not(caption)>*]:border-y [&>:not(caption)>*>*]:border-x';
const borderlessClasses = '[&>:not(:first-child)]:border-t-0';
const dividerClasses = '[&>[data-divider]]:border-t-2 [&>[data-divider]]:[border-top-color:currentcolor]';
const cardTableClasses = '[&>:not(caption):last-child>*:last-child>*]:border-b-0';

/** Bootstrap `.{bp}:table-responsive`: scroll horizontally below the breakpoint (viewport). */
const responsiveClasses: Record<'always' | TableBreakpoint, string> = {
  always: 'overflow-x-auto',
  sm: 'max-sm:overflow-x-auto',
  md: 'max-md:overflow-x-auto',
  lg: 'max-lg:overflow-x-auto',
  xl: 'max-xl:overflow-x-auto',
  '2xl': 'max-2xl:overflow-x-auto'
};

/**
 * Bootstrap `.{bp}:table-stacked`: below a *container* width (container query on the wrapper), the
 * header is visually hidden, rows become blocks and each cell shows its `data-cell` label.
 * `always` uses a container query that always matches, so it layers like the others.
 */
const stackedClasses: Record<'always' | TableBreakpoint, string> = {
  always:
    '@min-[0px]:[&>thead]:sr-only @min-[0px]:[&>tbody>tr]:block @min-[0px]:[&>tbody>tr]:[padding-block:var(--table-py)] @min-[0px]:[&>tbody>tr+tr]:border-t @min-[0px]:[&>tbody>tr>td]:block @min-[0px]:[&>tbody>tr>td]:[padding:calc(var(--table-py)*0.25)_calc(var(--table-px)*2)] @min-[0px]:[&>tbody>tr>td]:border-0 @min-[0px]:[&>tbody>tr>td:first-child]:font-bold @min-[0px]:[&>tbody>tr>td[data-cell]:not(:first-child)]:before:block @min-[0px]:[&>tbody>tr>td[data-cell]:not(:first-child)]:before:font-semibold @min-[0px]:[&>tbody>tr>td[data-cell]:not(:first-child)]:before:content-[attr(data-cell)] @min-[0px]:[&>tbody>tr>td:not(:first-child)+td]:before:mt-1',
  sm: '@max-[576px]:[&>thead]:sr-only @max-[576px]:[&>tbody>tr]:block @max-[576px]:[&>tbody>tr]:[padding-block:var(--table-py)] @max-[576px]:[&>tbody>tr+tr]:border-t @max-[576px]:[&>tbody>tr>td]:block @max-[576px]:[&>tbody>tr>td]:[padding:calc(var(--table-py)*0.25)_calc(var(--table-px)*2)] @max-[576px]:[&>tbody>tr>td]:border-0 @max-[576px]:[&>tbody>tr>td:first-child]:font-bold @max-[576px]:[&>tbody>tr>td[data-cell]:not(:first-child)]:before:block @max-[576px]:[&>tbody>tr>td[data-cell]:not(:first-child)]:before:font-semibold @max-[576px]:[&>tbody>tr>td[data-cell]:not(:first-child)]:before:content-[attr(data-cell)] @max-[576px]:[&>tbody>tr>td:not(:first-child)+td]:before:mt-1',
  md: '@max-[768px]:[&>thead]:sr-only @max-[768px]:[&>tbody>tr]:block @max-[768px]:[&>tbody>tr]:[padding-block:var(--table-py)] @max-[768px]:[&>tbody>tr+tr]:border-t @max-[768px]:[&>tbody>tr>td]:block @max-[768px]:[&>tbody>tr>td]:[padding:calc(var(--table-py)*0.25)_calc(var(--table-px)*2)] @max-[768px]:[&>tbody>tr>td]:border-0 @max-[768px]:[&>tbody>tr>td:first-child]:font-bold @max-[768px]:[&>tbody>tr>td[data-cell]:not(:first-child)]:before:block @max-[768px]:[&>tbody>tr>td[data-cell]:not(:first-child)]:before:font-semibold @max-[768px]:[&>tbody>tr>td[data-cell]:not(:first-child)]:before:content-[attr(data-cell)] @max-[768px]:[&>tbody>tr>td:not(:first-child)+td]:before:mt-1',
  lg: '@max-[1024px]:[&>thead]:sr-only @max-[1024px]:[&>tbody>tr]:block @max-[1024px]:[&>tbody>tr]:[padding-block:var(--table-py)] @max-[1024px]:[&>tbody>tr+tr]:border-t @max-[1024px]:[&>tbody>tr>td]:block @max-[1024px]:[&>tbody>tr>td]:[padding:calc(var(--table-py)*0.25)_calc(var(--table-px)*2)] @max-[1024px]:[&>tbody>tr>td]:border-0 @max-[1024px]:[&>tbody>tr>td:first-child]:font-bold @max-[1024px]:[&>tbody>tr>td[data-cell]:not(:first-child)]:before:block @max-[1024px]:[&>tbody>tr>td[data-cell]:not(:first-child)]:before:font-semibold @max-[1024px]:[&>tbody>tr>td[data-cell]:not(:first-child)]:before:content-[attr(data-cell)] @max-[1024px]:[&>tbody>tr>td:not(:first-child)+td]:before:mt-1',
  xl: '@max-[1280px]:[&>thead]:sr-only @max-[1280px]:[&>tbody>tr]:block @max-[1280px]:[&>tbody>tr]:[padding-block:var(--table-py)] @max-[1280px]:[&>tbody>tr+tr]:border-t @max-[1280px]:[&>tbody>tr>td]:block @max-[1280px]:[&>tbody>tr>td]:[padding:calc(var(--table-py)*0.25)_calc(var(--table-px)*2)] @max-[1280px]:[&>tbody>tr>td]:border-0 @max-[1280px]:[&>tbody>tr>td:first-child]:font-bold @max-[1280px]:[&>tbody>tr>td[data-cell]:not(:first-child)]:before:block @max-[1280px]:[&>tbody>tr>td[data-cell]:not(:first-child)]:before:font-semibold @max-[1280px]:[&>tbody>tr>td[data-cell]:not(:first-child)]:before:content-[attr(data-cell)] @max-[1280px]:[&>tbody>tr>td:not(:first-child)+td]:before:mt-1',
  '2xl':
    '@max-[1536px]:[&>thead]:sr-only @max-[1536px]:[&>tbody>tr]:block @max-[1536px]:[&>tbody>tr]:[padding-block:var(--table-py)] @max-[1536px]:[&>tbody>tr+tr]:border-t @max-[1536px]:[&>tbody>tr>td]:block @max-[1536px]:[&>tbody>tr>td]:[padding:calc(var(--table-py)*0.25)_calc(var(--table-px)*2)] @max-[1536px]:[&>tbody>tr>td]:border-0 @max-[1536px]:[&>tbody>tr>td:first-child]:font-bold @max-[1536px]:[&>tbody>tr>td[data-cell]:not(:first-child)]:before:block @max-[1536px]:[&>tbody>tr>td[data-cell]:not(:first-child)]:before:font-semibold @max-[1536px]:[&>tbody>tr>td[data-cell]:not(:first-child)]:before:content-[attr(data-cell)] @max-[1536px]:[&>tbody>tr>td:not(:first-child)+td]:before:mt-1'
};

const breakpointKey = (value: boolean | TableBreakpoint | undefined) =>
  value === true ? 'always' : value || undefined;

export const Table = ({
  children,
  caption,
  captionPosition = 'bottom',
  variant,
  striped = false,
  stripedColumns = false,
  hover = false,
  bordered = false,
  borderless = false,
  size = 'medium',
  align = 'top',
  responsive = false,
  stacked = false,
  card = false
}: TableProps) => {
  const responsiveKey = breakpointKey(responsive);
  const stackedKey = breakpointKey(stacked);

  let table = (
    <table
      className={[
        baseClasses,
        dataVariantClasses,
        sizeClasses[size],
        alignClasses[align],
        variant ? variantClasses[variant] : '',
        striped ? stripedClasses : '',
        stripedColumns ? stripedColumnsClasses : '',
        hover ? hoverClasses : '',
        borderless ? borderlessClasses : `${cellBorderClasses} ${dividerClasses}`,
        bordered && !borderless ? borderedClasses : '',
        card ? cardTableClasses : '',
        stackedKey ? stackedClasses[stackedKey] : ''
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {caption && (
        <caption
          className={['py-1.5 text-start font-sans text-sm text-fg-3', captionPosition === 'top' ? 'caption-top' : 'caption-bottom'].join(' ')}
        >
          {caption}
        </caption>
      )}
      {children}
    </table>
  );

  // Stacked tables need a query container: the responsive wrapper (as in Bootstrap).
  // A scrolling wrapper must be reachable by keyboard (WCAG 2.1.1, axe `scrollable-region-focusable`),
  // so responsive wrappers are a focusable, named region with a visible focus ring.
  if (responsiveKey || stackedKey) {
    table = (
      <div
        data-table-wrapper=""
        {...(responsiveKey
          ? { tabIndex: 0, role: 'region', 'aria-label': typeof caption === 'string' ? caption : 'Table' }
          : {})}
        className={[
          '@container',
          responsiveKey ? responsiveClasses[responsiveKey] : '',
          responsiveKey ? 'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-fg' : ''
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {table}
      </div>
    );
  }

  if (card) {
    table = (
      <div data-table-card="" className="overflow-hidden rounded-xl border border-foreground/15">
        {table}
      </div>
    );
  }

  return table;
};
