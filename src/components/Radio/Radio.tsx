import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import {
  choiceCardClasses,
  choiceCardLabelClasses,
  choiceDescriptionClasses,
  choiceLabelSizeClasses,
  choiceLayoutClasses
} from '../FormField/choiceStyles';
import { focusClasses, joinClasses, joinIds, type ControlSize, type ControlVariant } from '../FormField/controlStyles';

export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'className' | 'style'> {
  /** Visible label */
  label: ReactNode;
  /** Radios with the same `name` form one group: only one can be checked */
  name: string;
  /** Help text under the label */
  description?: ReactNode;
  /** Circle size (also sizes the label text) */
  size?: ControlSize;
  /** Theme color when checked */
  variant?: ControlVariant;
  /** Invalid state */
  invalid?: boolean;
  /** Card layout: padded, the whole card is clickable, tinted when checked (Bootstrap .form-field-card) */
  card?: boolean;
}

// Bootstrap 6 .radio: pure CSS (no SVG). 1.25rem circle (sm 1rem, lg 1.5rem); checked = theme base
// fill with a dot (inset 25%) in the theme's contrast color.
const circleClasses = [
  'peer relative my-0.5 shrink-0 cursor-pointer appearance-none rounded-full border border-border bg-background',
  'transition-[color,background-color,border-color] duration-150',
  "before:absolute before:inset-[25%] before:scale-0 before:rounded-full before:bg-current before:opacity-0 before:transition-[opacity,scale] before:duration-150 before:content-['']",
  'checked:before:scale-100 checked:before:opacity-100',
  'forced-colors:before:outline-2 forced-colors:before:outline-transparent',
  'disabled:cursor-default disabled:bg-surface-3 disabled:checked:opacity-65',
  'aria-invalid:border-danger-border aria-invalid:checked:border-danger aria-invalid:checked:bg-danger aria-invalid:checked:text-danger-contrast',
  focusClasses
].join(' ');

const sizeClasses: Record<ControlSize, string> = {
  small: 'size-4',
  medium: 'size-5',
  large: 'size-6 my-1.5'
};

const variantClasses: Record<ControlVariant, string> = {
  primary: 'checked:border-primary checked:bg-primary checked:text-primary-contrast',
  secondary: 'checked:border-secondary-border checked:bg-secondary checked:text-secondary-contrast',
  success: 'checked:border-success checked:bg-success checked:text-success-contrast',
  danger: 'checked:border-danger checked:bg-danger checked:text-danger-contrast',
  warning: 'checked:border-warning checked:bg-warning checked:text-warning-contrast',
  info: 'checked:border-info checked:bg-info checked:text-info-contrast'
};

export const Radio = ({
  label,
  description,
  size = 'medium',
  variant = 'primary',
  invalid = false,
  card = false,
  id: idProp,
  'aria-describedby': describedByProp,
  ...rest
}: RadioProps) => {
  const generatedId = useId();
  const id = idProp ?? `radio-${generatedId}`;
  const descriptionId = description ? `${id}-description` : undefined;

  return (
    <div className={joinClasses(choiceLayoutClasses, card && choiceCardClasses)}>
      <input
        {...rest}
        id={id}
        type="radio"
        aria-describedby={joinIds(describedByProp, descriptionId)}
        aria-invalid={invalid || undefined}
        className={joinClasses(circleClasses, sizeClasses[size], variantClasses[variant])}
      />
      <label
        htmlFor={id}
        className={joinClasses(
          'cursor-pointer peer-disabled:cursor-default peer-disabled:text-fg-3 peer-aria-invalid:text-danger-fg',
          choiceLabelSizeClasses[size],
          card && choiceCardLabelClasses
        )}
      >
        {label}
      </label>
      {description && (
        <p id={descriptionId} className={choiceDescriptionClasses}>
          {description}
        </p>
      )}
    </div>
  );
};
