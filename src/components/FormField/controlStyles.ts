/*
 * Shared form-control styles: Bootstrap 6 forms (scss/forms/_form-control.scss and the --btn-input-*
 * root tokens), written as Tailwind classes. Every class is written out in full so Tailwind
 * generates it.
 *
 *   Bootstrap token                       Tailwind
 *   --btn-input-min-height 2.375rem    →  min-h-[2.375rem]   (sm 2rem → min-h-8, lg 2.75rem → min-h-11)
 *   --btn-input-padding .375rem .75rem →  py-1.5 px-3        (sm .25/.625rem, lg .5/1rem)
 *   --btn-input-font-size              →  text-md            (sm text-sm, lg text-md)
 *   --control-border-radius radius-5   →  rounded-lg (.5rem) (lg radius-7 → rounded-xl)
 *   --control-border-color             →  border-border
 *   --control-box-shadow (inset)       →  shadow-[inset_0_1px_2px_…] (8% light / 26% dark)
 *   --control-placeholder-color fg-3   →  placeholder:text-fg-3
 *   --control-disabled-bg bg-2         →  disabled:bg-surface-2
 *
 * Focus: Bootstrap draws a 3px ring in the theme's `focus-ring` color (a 50% mix with the page
 * background), which is under 3:1 against white. Like the other components we use a solid 2px
 * outline in `primary-fg` (blue-600 / dark blue-400), inset 1px as in Bootstrap.
 */

export type ControlSize = 'small' | 'medium' | 'large';

export type ControlVariant = 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info';

export const controlSizeClasses: Record<ControlSize, string> = {
  small: 'min-h-8 px-2.5 py-1 text-sm rounded-lg',
  medium: 'min-h-[2.375rem] px-3 py-1.5 text-md rounded-lg',
  large: 'min-h-11 px-4 py-2 text-md rounded-xl'
};

export const focusClasses = 'focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-primary-fg';

export const controlBaseClasses = [
  'flex w-full appearance-none border border-border bg-background bg-clip-padding font-sans text-foreground',
  'shadow-[inset_0_1px_2px_rgb(0_0_0/0.08)] dark:shadow-[inset_0_1px_2px_rgb(0_0_0/0.26)]',
  'transition-[border-color,box-shadow] duration-150 ease-in-out',
  'placeholder:text-fg-3 placeholder:opacity-100',
  'disabled:bg-surface-2 disabled:opacity-100',
  focusClasses
].join(' ');

/**
 * Validation states:
 * - server side: the `invalid` prop sets `aria-invalid`, `valid` sets `data-valid`
 * - client side: put `data-validate` on the <form> (Bootstrap's `data-bs-validate`) and the browser's
 *   `:user-invalid` state is styled after the user interacts; `data-validate="valid"` also styles
 *   `:user-valid`.
 */
export const controlValidationClasses = [
  'aria-invalid:border-danger-border aria-invalid:focus-visible:outline-danger-fg',
  'data-valid:border-success-border data-valid:focus-visible:outline-success-fg-emphasis',
  'in-data-validate:user-invalid:border-danger-border in-data-validate:user-invalid:focus-visible:outline-danger-fg',
  'in-data-[validate=valid]:user-valid:border-success-border in-data-[validate=valid]:user-valid:focus-visible:outline-success-fg-emphasis'
].join(' ');

/** Floating-label control sizing (Bootstrap .form-floating > .form-control). */
export const floatingControlClasses = [
  'h-[calc(3.75rem+2px)] min-h-[calc(3.75rem+2px)] px-[calc(0.75rem*1.25)] py-4 leading-[1.25]',
  'placeholder:text-transparent focus:placeholder:text-fg-3',
  'focus:pt-[1.625rem] focus:pb-[0.625rem] not-placeholder-shown:pt-[1.625rem] not-placeholder-shown:pb-[0.625rem]',
  'autofill:pt-[1.625rem] autofill:pb-[0.625rem]'
].join(' ');

/** Floating selects and date/time inputs are always laid out as floated. */
export const floatingAlwaysPaddedClasses = 'pt-[1.625rem] pb-[0.625rem]';

export const joinClasses = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(' ');

export const joinIds = (...ids: (string | false | null | undefined)[]) => ids.filter(Boolean).join(' ') || undefined;
