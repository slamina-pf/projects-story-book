import { useContext, useId, type ChangeEvent, type ReactNode } from 'react';
import { appearanceClasses, buttonSizeClasses, type Appearance, type ButtonSize, type ThemeVariant } from '../variantStyles';
import { ButtonGroupContext } from './buttonGroupContext';

export interface ToggleButtonProps {
  /** Button text */
  label: ReactNode;
  /** `checkbox`: toggles on/off; `radio`: one of a group (same `name`) */
  type?: 'checkbox' | 'radio';
  /** Form field name (radios with the same name form one group) */
  name?: string;
  /** Form value */
  value?: string;
  /** Controlled checked state */
  checked?: boolean;
  /** Initial checked state when uncontrolled */
  defaultChecked?: boolean;
  /** Change handler */
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  /** Disabled state */
  disabled?: boolean;
  /** Theme color */
  variant?: ThemeVariant;
  /** Style when not checked; checked buttons look solid */
  appearance?: Exclude<Appearance, 'solid'>;
  /** Size */
  size?: ButtonSize;
}

/*
 * Bootstrap 6 .btn-check: a real checkbox/radio, visually hidden inside a <label> styled as a button.
 * Checked → the solid style plus an inset shadow; the focus ring follows the hidden input.
 */
const checkedClasses: Record<ThemeVariant, string> = {
  primary: 'has-checked:border-blue-600 has-checked:bg-blue-600 has-checked:text-white',
  accent: 'has-checked:border-indigo-600 has-checked:bg-indigo-600 has-checked:text-white',
  secondary: 'has-checked:border-gray-200 has-checked:bg-gray-200 has-checked:text-gray-900 dark:has-checked:border-gray-600 dark:has-checked:bg-gray-600 dark:has-checked:text-white',
  success: 'has-checked:border-green-700 has-checked:bg-green-700 has-checked:text-white',
  danger: 'has-checked:border-red-600 has-checked:bg-red-600 has-checked:text-white',
  warning: 'has-checked:border-yellow-500 has-checked:bg-yellow-500 has-checked:text-gray-900',
  info: 'has-checked:border-cyan-500 has-checked:bg-cyan-500 has-checked:text-gray-900',
  inverse: 'has-checked:border-gray-900 has-checked:bg-gray-900 has-checked:text-white dark:has-checked:border-gray-25 dark:has-checked:bg-gray-25 dark:has-checked:text-gray-900'
};

export const ToggleButton = ({
  label,
  type = 'checkbox',
  name,
  value,
  checked,
  defaultChecked,
  onChange,
  disabled = false,
  variant = 'primary',
  appearance = 'outline',
  size: sizeProp
}: ToggleButtonProps) => {
  const group = useContext(ButtonGroupContext);
  const size = sizeProp ?? group?.size ?? 'medium';
  const id = useId();

  return (
    <label
      htmlFor={id}
      className={[
        'relative inline-flex shrink-0 cursor-pointer items-center justify-center border font-sans whitespace-nowrap select-none transition-[color,background-color,border-color,box-shadow] duration-150',
        buttonSizeClasses[size],
        appearanceClasses[appearance][variant],
        checkedClasses[variant],
        'has-checked:shadow-[inset_0_2px_4px_rgb(0_0_0/0.15)]',
        'has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-primary-fg',
        'has-disabled:pointer-events-none has-disabled:opacity-65'
      ].join(' ')}
    >
      <input
        id={id}
        type={type}
        name={name}
        value={value}
        checked={checked}
        defaultChecked={defaultChecked}
        onChange={onChange}
        disabled={disabled}
        className="pointer-events-none absolute size-px overflow-hidden [clip-path:inset(50%)]"
      />
      {label}
    </label>
  );
};
