import type { ReactNode } from 'react';
import { ButtonClose } from '../ButtonClose/ButtonClose';
import { staticSubtleClasses, type ThemeVariant } from '../variantStyles';

export interface AlertProps {
  /** Theme color */
  variant?: ThemeVariant;
  /** The alert text */
  message: ReactNode;
  /** Optional heading above the message (Bootstrap `.alert-heading`) */
  heading?: ReactNode;
  /** Optional icon before the content */
  icon?: ReactNode;
  /** Additional content under the message (paragraphs, links, a divider…) */
  children?: ReactNode;
  /** Close handler; when provided, a dismiss button is shown */
  onClose?: () => void;
  /** Accessible name of the dismiss button */
  closeLabel?: string;
}

/*
 * Bootstrap 6 .alert (scss/_alert.scss): flex, gap .5rem, padding 1rem, radius .75rem, 1px border;
 * colors from the theme (bg-subtle + border, text in fg-emphasis for contrast). Links inside are
 * semibold and inherit the color (Bootstrap `.alert-link`); dividers use the theme border.
 */
export const Alert = ({ variant = 'primary', message, heading, icon, children, onClose, closeLabel = 'Dismiss' }: AlertProps) => {
  return (
    <div
      role="alert"
      className={[
        'flex items-start gap-2 rounded-xl border p-4 font-sans text-md',
        '[&_a]:font-semibold [&_a]:text-inherit [&_a]:underline [&_hr]:my-3 [&_hr]:border-current [&_hr]:opacity-25',
        staticSubtleClasses[variant]
      ].join(' ')}
    >
      {icon && (
        <span aria-hidden="true" className="mt-0.5 flex shrink-0 [&_svg]:size-5">
          {icon}
        </span>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {heading && <p className="text-lg font-medium leading-heading">{heading}</p>}
        <div>{message}</div>
        {children}
      </div>
      {onClose && <ButtonClose size="medium" label={closeLabel} onClick={onClose} />}
    </div>
  );
};
