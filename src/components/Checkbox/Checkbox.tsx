import { useEffect, useId, useRef, type CSSProperties, type InputHTMLAttributes, type ReactNode } from 'react';
import {
  choiceCardClasses,
  choiceCardLabelClasses,
  choiceDescriptionClasses,
  choiceLabelSizeClasses,
  choiceLayoutClasses
} from '../FormField/choiceStyles';
import { focusClasses, joinClasses, joinIds, type ControlSize, type ControlVariant } from '../FormField/controlStyles';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'className' | 'style'> {
  /** Visible label */
  label: ReactNode;
  /** Help text under the label */
  description?: ReactNode;
  /** Mixed state ("some selected"), shown as a dash; announced as "mixed" */
  indeterminate?: boolean;
  /** Box size (also sizes the label text) */
  size?: ControlSize;
  /** Theme color when checked */
  variant?: ControlVariant;
  /** Invalid state */
  invalid?: boolean;
  /** Card layout: padded, the whole card is clickable, tinted when checked (Bootstrap .form-field-card) */
  card?: boolean;
}

// Bootstrap 6 .check: 1.25rem box (sm 1rem, lg 1.5rem), radius 33%, border-color border,
// checked fill = theme base color, mark drawn with a CSS mask in the theme's contrast color.
const icons = {
  '--check-icon-checked':
    "url(\"data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3e%3cpath fill='none' stroke='black' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='m5.5 10 3 3 6-6'/%3e%3c/svg%3e\")",
  '--check-icon-indeterminate':
    "url(\"data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3e%3cpath fill='none' stroke='black' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M6 10h8'/%3e%3c/svg%3e\")"
} as CSSProperties;

const boxClasses = [
  'peer relative my-0.5 shrink-0 cursor-pointer appearance-none rounded-[33%] border border-border bg-background',
  'transition-[background-color,border-color] duration-150',
  "before:absolute before:inset-0 before:scale-0 before:opacity-0 before:transition-[opacity,scale] before:duration-150 before:content-['']",
  'before:[mask-image:var(--check-icon-checked)] before:[mask-position:center] before:[mask-repeat:no-repeat] before:[mask-size:contain]',
  'checked:before:scale-100 checked:before:opacity-100 indeterminate:before:scale-100 indeterminate:before:opacity-100',
  'indeterminate:before:[mask-image:var(--check-icon-indeterminate)]',
  'forced-colors:before:bg-[CanvasText]',
  'disabled:cursor-default disabled:bg-surface-3 disabled:checked:opacity-65 disabled:indeterminate:opacity-65',
  'aria-invalid:border-danger-border aria-invalid:checked:border-danger aria-invalid:checked:bg-danger',
  focusClasses
].join(' ');

const sizeClasses: Record<ControlSize, string> = {
  small: 'size-4',
  medium: 'size-5',
  large: 'size-6'
};

const variantClasses: Record<ControlVariant, string> = {
  primary: 'before:bg-primary-contrast checked:border-primary checked:bg-primary indeterminate:border-primary indeterminate:bg-primary',
  secondary: 'before:bg-secondary-contrast checked:border-secondary-border checked:bg-secondary indeterminate:border-secondary-border indeterminate:bg-secondary',
  success: 'before:bg-success-contrast checked:border-success checked:bg-success indeterminate:border-success indeterminate:bg-success',
  danger: 'before:bg-danger-contrast checked:border-danger checked:bg-danger indeterminate:border-danger indeterminate:bg-danger',
  warning: 'before:bg-warning-contrast checked:border-warning checked:bg-warning indeterminate:border-warning indeterminate:bg-warning',
  info: 'before:bg-info-contrast checked:border-info checked:bg-info indeterminate:border-info indeterminate:bg-info'
};

export const Checkbox = ({
  label,
  description,
  indeterminate = false,
  size = 'medium',
  variant = 'primary',
  invalid = false,
  card = false,
  id: idProp,
  'aria-describedby': describedByProp,
  ...rest
}: CheckboxProps) => {
  const generatedId = useId();
  const id = idProp ?? `checkbox-${generatedId}`;
  const descriptionId = description ? `${id}-description` : undefined;
  const ref = useRef<HTMLInputElement>(null);

  // `indeterminate` is a DOM property, not an attribute
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <div className={joinClasses(choiceLayoutClasses, card && choiceCardClasses)}>
      <input
        {...rest}
        ref={ref}
        id={id}
        type="checkbox"
        style={icons}
        aria-describedby={joinIds(describedByProp, descriptionId)}
        aria-invalid={invalid || undefined}
        className={joinClasses(boxClasses, sizeClasses[size], variantClasses[variant])}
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
