import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import {
  choiceCardClasses,
  choiceCardLabelClasses,
  choiceDescriptionClasses,
  choiceLabelSizeClasses,
  choiceLayoutClasses
} from '../FormField/choiceStyles';
import { joinClasses, joinIds, type ControlSize, type ControlVariant } from '../FormField/controlStyles';

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'role' | 'className' | 'style'> {
  /** Visible label */
  label: ReactNode;
  /** Help text under the label */
  description?: ReactNode;
  /** Track size (also sizes the label text) */
  size?: ControlSize;
  /** Theme color when on */
  variant?: ControlVariant;
  /** Invalid state */
  invalid?: boolean;
  /** Card layout: padded, the whole card is clickable, tinted when on (Bootstrap .form-field-card) */
  card?: boolean;
}

// Bootstrap 6 .switch: a track (height 1.25rem, width ×1.75, padding 1px, pill) drawn around an
// invisible checkbox with role="switch"; the thumb is the track's ::before and slides when checked.
// Sizes change --switch-h (sm 1rem, lg 1.5rem); the thumb is height − 2×padding − 2×border.
const trackClasses = [
  'relative my-0.5 inline-flex shrink-0 rounded-full border border-border bg-surface-3 p-px',
  'h-(--switch-h) w-[calc(var(--switch-h)*1.75)]',
  'shadow-[inset_0_1px_2px_rgb(0_0_0/0.05)] transition-[background-color,border-color] duration-150',
  "before:absolute before:start-px before:top-1/2 before:size-[calc(var(--switch-h)-4px)] before:-translate-y-1/2 before:rounded-full before:bg-white before:shadow-[0_1px_2px_rgb(0_0_0/0.1)] before:transition-[inset-inline-start] before:duration-150 before:content-['']",
  'has-checked:before:start-[calc(100%-var(--switch-h)+4px-1px)]',
  'has-focus-visible:outline-2 has-focus-visible:-outline-offset-1 has-focus-visible:outline-primary-fg',
  'has-[input:disabled:not(:checked)]:bg-surface-3 has-[input:disabled:not(:checked)]:before:bg-fg-3 has-[input:disabled:not(:checked)]:before:opacity-40',
  'has-[input:checked:disabled]:opacity-65',
  'has-aria-invalid:border-danger-border has-[input[aria-invalid=true]:checked]:border-danger has-[input[aria-invalid=true]:checked]:bg-danger',
  'forced-colors:before:outline-1 forced-colors:before:outline-transparent'
].join(' ');

const sizeClasses: Record<ControlSize, string> = {
  small: '[--switch-h:1rem]',
  medium: '[--switch-h:1.25rem]',
  large: '[--switch-h:1.5rem]'
};

const variantClasses: Record<ControlVariant, string> = {
  primary: 'has-checked:border-primary has-checked:bg-primary has-checked:before:bg-primary-contrast',
  secondary: 'has-checked:border-secondary-border has-checked:bg-secondary has-checked:before:bg-secondary-contrast',
  success: 'has-checked:border-success has-checked:bg-success has-checked:before:bg-success-contrast',
  danger: 'has-checked:border-danger has-checked:bg-danger has-checked:before:bg-danger-contrast',
  warning: 'has-checked:border-warning has-checked:bg-warning has-checked:before:bg-warning-contrast',
  info: 'has-checked:border-info has-checked:bg-info has-checked:before:bg-info-contrast'
};

export const Switch = ({
  label,
  description,
  size = 'medium',
  variant = 'primary',
  invalid = false,
  card = false,
  id: idProp,
  'aria-describedby': describedByProp,
  ...rest
}: SwitchProps) => {
  const generatedId = useId();
  const id = idProp ?? `switch-${generatedId}`;
  const descriptionId = description ? `${id}-description` : undefined;

  return (
    <div className={joinClasses(choiceLayoutClasses, card && choiceCardClasses)}>
      <span className={joinClasses('peer', trackClasses, sizeClasses[size], variantClasses[variant])}>
        <input
          {...rest}
          id={id}
          type="checkbox"
          role="switch"
          aria-describedby={joinIds(describedByProp, descriptionId)}
          aria-invalid={invalid || undefined}
          className="absolute inset-0 cursor-pointer appearance-none rounded-full bg-transparent outline-0 disabled:cursor-default"
        />
      </span>
      <label
        htmlFor={id}
        className={joinClasses(
          'cursor-pointer peer-has-disabled:cursor-default peer-has-disabled:text-fg-3 peer-has-aria-invalid:text-danger-fg',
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
