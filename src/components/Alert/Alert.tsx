import { ButtonClose } from '../ButtonClose/ButtonClose';

export interface AlertProps {
  /** Visual style of the alert */
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info';
  /** Alert message text */
  message: string;
  /** Optional close handler; when provided, renders a dismiss button */
  onClose?: () => void;
}

const variantClasses: Record<NonNullable<AlertProps['variant']>, string> = {
  primary: 'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950 dark:text-blue-200 dark:border-blue-800',
  secondary: 'bg-gray-50 text-gray-800 border-gray-200 dark:bg-gray-800 dark:text-gray-100 dark:border-gray-700',
  success: 'bg-green-50 text-green-800 border-green-200 dark:bg-green-950 dark:text-green-200 dark:border-green-800',
  danger: 'bg-red-50 text-red-800 border-red-200 dark:bg-red-950 dark:text-red-200 dark:border-red-800',
  warning: 'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-800',
  info: 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950 dark:text-sky-200 dark:border-sky-800'
};

export const Alert = ({ variant = 'primary', message, onClose }: AlertProps) => {
  return (
    <div
      role="alert"
      className={[
        'flex items-start justify-between gap-3 rounded-lg border px-4 py-3 font-sans text-sm',
        variantClasses[variant]
      ].join(' ')}
    >
      <span>{message}</span>
      {onClose && <ButtonClose size="small" label="Dismiss" onClick={onClose} />}
    </div>
  );
};
