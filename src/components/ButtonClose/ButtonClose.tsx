export interface ButtonCloseProps {
  /** Size of the button (affects hit-target padding and icon size) */
  size?: 'small' | 'medium' | 'large';
  /** Accessible label (also used as aria-label since this is icon-only) */
  label?: string;
  /** Optional click handler */
  onClick?: () => void;
}

const sizeClasses: Record<NonNullable<ButtonCloseProps['size']>, string> = {
  small: 'p-1',
  medium: 'p-1.5',
  large: 'p-2'
};

const iconSizeClasses: Record<NonNullable<ButtonCloseProps['size']>, string> = {
  small: 'h-3.5 w-3.5',
  medium: 'h-4 w-4',
  large: 'h-5 w-5'
};

export const ButtonClose = ({ size = 'medium', label = 'Close', onClick }: ButtonCloseProps) => {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={[
        'inline-flex cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-gray-500 transition-colors',
        'hover:bg-gray-200 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-200',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600',
        sizeClasses[size]
      ].join(' ')}
    >
      <svg
        className={iconSizeClasses[size]}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
      </svg>
    </button>
  );
};
