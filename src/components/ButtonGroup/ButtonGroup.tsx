import type { ReactNode } from 'react';
import type { ButtonSize } from '../variantStyles';
import { ButtonGroupContext } from './buttonGroupContext';

export interface ButtonGroupProps {
  /** Buttons (Button, ToggleButton, Menu…) */
  children: ReactNode;
  /** Accessible name of the group (required: screen readers announce it) */
  'aria-label': string;
  /** Stack the buttons vertically */
  vertical?: boolean;
  /** Thin dividers between buttons (useful for same-colored solid buttons) */
  divider?: boolean;
  /** One size for every button in the group */
  size?: ButtonSize;
}

/*
 * Bootstrap 6 .btn-group (scss/buttons/_button-group.scss): buttons join into one control: inner
 * corners square, borders overlap by 1px, hovered/pressed/focused buttons are raised above their
 * neighbours. `.btn-group-divider`: a 1px line at 25% opacity of the text color, 25% inset.
 */
const horizontalClasses =
  'inline-flex [&>*:not(:first-child)]:-ms-px [&>*:not(:last-child)]:rounded-e-none [&>*:not(:first-child)]:rounded-s-none';

const verticalClasses =
  'inline-flex flex-col items-stretch [&>*]:w-full [&>*:not(:first-child)]:-mt-px [&>*:not(:last-child)]:rounded-b-none [&>*:not(:first-child)]:rounded-t-none';

const layeringClasses = '[&>*]:flex-auto [&>*:hover]:z-[1] [&>[aria-pressed=true]]:z-[2] [&>:has(input:checked)]:z-[2] [&>*:focus-visible]:z-[3] [&>:has(:focus-visible)]:z-[3]';

const dividerHorizontalClasses =
  "[&>*+*]:before:absolute [&>*+*]:before:inset-y-1/4 [&>*+*]:before:-start-px [&>*+*]:before:z-[3] [&>*+*]:before:w-px [&>*+*]:before:bg-current [&>*+*]:before:opacity-25 [&>*+*]:before:content-['']";

const dividerVerticalClasses =
  "[&>*+*]:before:absolute [&>*+*]:before:inset-x-3 [&>*+*]:before:-top-px [&>*+*]:before:z-[3] [&>*+*]:before:h-px [&>*+*]:before:bg-current [&>*+*]:before:opacity-25 [&>*+*]:before:content-['']";

export const ButtonGroup = ({ children, 'aria-label': ariaLabel, vertical = false, divider = false, size }: ButtonGroupProps) => (
  <div
    role="group"
    aria-label={ariaLabel}
    className={[
      'relative align-middle',
      vertical ? verticalClasses : horizontalClasses,
      layeringClasses,
      divider && (vertical ? dividerVerticalClasses : dividerHorizontalClasses)
    ]
      .filter(Boolean)
      .join(' ')}
  >
    <ButtonGroupContext.Provider value={{ size }}>{children}</ButtonGroupContext.Provider>
  </div>
);

export interface ButtonToolbarProps {
  /** Button groups (and other controls) */
  children: ReactNode;
  /** Accessible name of the toolbar */
  'aria-label': string;
}

/** Bootstrap 6 .btn-toolbar: groups side by side, wrapping, gap .5rem. */
export const ButtonToolbar = ({ children, 'aria-label': ariaLabel }: ButtonToolbarProps) => (
  <div role="toolbar" aria-label={ariaLabel} className="flex flex-wrap justify-start gap-2">
    {children}
  </div>
);
