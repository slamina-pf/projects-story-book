import { focusRingClasses } from '../variantStyles';

export interface ButtonCloseProps {
  /** Size of the icon: 1rem, 1.25rem (Bootstrap's default) or 1.5rem */
  size?: 'small' | 'medium' | 'large';
  /** Accessible name (the button only shows an icon) */
  label?: string;
  /** Disabled state */
  disabled?: boolean;
  /** Click handler */
  onClick?: () => void;
}

/*
 * Bootstrap 6 .btn-close (scss/buttons/_close.scss): an icon-only button in the body text color at
 * 50% opacity (75% on hover, 85% on focus, 25% disabled), radius .375rem, no padding.
 * The icon inherits the color, so it works in dark mode and inside colored components.
 */
const sizeClasses: Record<NonNullable<ButtonCloseProps['size']>, string> = {
  small: 'size-4',
  medium: 'size-5',
  large: 'size-6'
};

export const ButtonClose = ({ size = 'medium', label = 'Close', disabled = false, onClick }: ButtonCloseProps) => {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={[
        'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-current opacity-50 transition-opacity',
        'hover:opacity-75 focus-visible:opacity-85 disabled:pointer-events-none disabled:opacity-25',
        focusRingClasses
      ].join(' ')}
    >
      <svg className={sizeClasses[size]} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" aria-hidden="true">
        <path d="m4.5 4.5 7 7m0-7-7 7" />
      </svg>
    </button>
  );
};
