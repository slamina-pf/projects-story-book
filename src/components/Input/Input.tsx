import type { InputHTMLAttributes, ReactNode, Ref } from 'react';
import {
  controlBaseClasses,
  controlSizeClasses,
  controlValidationClasses,
  floatingAlwaysPaddedClasses,
  floatingControlClasses,
  joinClasses,
  type ControlSize
} from '../FormField/controlStyles';
import { useControl } from '../FormField/formContext';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'className' | 'style'> {
  /** Control size */
  size?: ControlSize;
  /** Invalid state (sets `aria-invalid`); usually set through FormField */
  invalid?: boolean;
  /** Valid state */
  valid?: boolean;
  /** Read-only value shown as plain text, without the control frame (Bootstrap `.form-control-plaintext`) */
  plaintext?: boolean;
  /** Dropdown caret, for inputs with a `list` datalist (Bootstrap `.form-control-caret`) */
  caret?: boolean;
  /** Icon or text shown inside the control before the value (Bootstrap form adorn) */
  startAdornment?: ReactNode;
  /** Icon, text or a small button shown inside the control after the value */
  endAdornment?: ReactNode;
  /** Ref to the <input> element */
  ref?: Ref<HTMLInputElement>;
}

const caretClasses =
  'pe-9 bg-[url(data:image/svg+xml,%3csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%2016%2016%27%3e%3cpath%20fill=%27none%27%20stroke=%27%2300000080%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%20stroke-width=%272%27%20d=%27m2%205%206%206%206-6%27/%3e%3c/svg%3e)] dark:bg-[url(data:image/svg+xml,%3csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%2016%2016%27%3e%3cpath%20fill=%27none%27%20stroke=%27%23ffffff80%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%20stroke-width=%272%27%20d=%27m2%205%206%206%206-6%27/%3e%3c/svg%3e)] bg-[length:16px_12px] bg-[position:right_0.75rem_center] bg-no-repeat';

// Bootstrap .form-control[type=file]: the button is a flush "action" segment (bg-1, hover bg-2).
const fileClasses =
  'overflow-hidden enabled:cursor-pointer file:-my-1.5 file:-ms-3 file:me-3 file:border-0 file:border-e file:border-border file:bg-surface-1 file:px-3 file:py-1.5 file:text-foreground hover:enabled:file:bg-surface-2';

// Bootstrap .form-control-color: square, padded swatch.
const colorClasses = 'w-[2.375rem]! shrink-0 cursor-pointer p-1.5 [&::-webkit-color-swatch]:rounded-lg [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0 [&::-moz-color-swatch]:rounded-lg [&::-moz-color-swatch]:border-0';

const plaintextClasses = 'block w-full border-y border-transparent bg-transparent py-1.5 text-foreground outline-0';

// Bootstrap .form-ghost: a borderless input inside a framed wrapper.
const ghostClasses =
  'block w-full min-w-0 flex-1 border-0 bg-transparent p-0 text-inherit [font:inherit] outline-0 placeholder:text-fg-3 placeholder:opacity-100 disabled:cursor-not-allowed disabled:text-fg-4';

const floatingAlwaysTypes = new Set(['date', 'time', 'datetime-local', 'month', 'week']);

export const Input = ({
  size: sizeProp,
  invalid: invalidProp,
  valid: validProp,
  plaintext = false,
  caret = false,
  startAdornment,
  endAdornment,
  id: idProp,
  required: requiredProp,
  type = 'text',
  placeholder,
  ref,
  'aria-describedby': describedByProp,
  ...rest
}: InputProps) => {
  const { id, size, invalid, valid, required, describedBy, floating } = useControl({
    id: idProp,
    size: sizeProp,
    invalid: invalidProp,
    valid: validProp,
    required: requiredProp,
    'aria-describedby': describedByProp
  });

  const shared = {
    ...rest,
    id,
    ref,
    type,
    required,
    readOnly: plaintext || rest.readOnly,
    // Floating labels need a non-empty placeholder to know when the field is empty
    placeholder: floating ? (placeholder ?? ' ') : placeholder,
    'aria-describedby': describedBy,
    'aria-invalid': invalid || undefined,
    'data-valid': valid ? '' : undefined
  };

  if (startAdornment || endAdornment) {
    // Bootstrap 6 form adorn: the frame is a <label> wrapping a ghost input, so a click anywhere focuses it.
    return (
      <label
        className={joinClasses(
          controlBaseClasses,
          controlSizeClasses[size],
          controlValidationClasses,
          'cursor-text items-center gap-2 focus-within:outline-2 focus-within:-outline-offset-1 focus-within:outline-primary-fg',
          'has-[input[aria-invalid=true]]:border-danger-border has-[input[aria-invalid=true]]:focus-within:outline-danger-fg',
          'has-[input:disabled]:bg-surface-2'
        )}
      >
        {startAdornment && <span className="flex shrink-0 items-center text-fg-2 select-none [&_svg]:size-4">{startAdornment}</span>}
        <input {...shared} className={ghostClasses} />
        {endAdornment && <span className="flex shrink-0 items-center text-fg-2 [&_svg]:size-4">{endAdornment}</span>}
      </label>
    );
  }

  if (plaintext) {
    return <input {...shared} className={joinClasses(plaintextClasses, controlSizeClasses[size], 'rounded-none px-0')} />;
  }

  return (
    <input
      {...shared}
      className={joinClasses(
        controlBaseClasses,
        controlSizeClasses[size],
        controlValidationClasses,
        type === 'file' && fileClasses,
        type === 'color' && colorClasses,
        caret && caretClasses,
        floating && floatingControlClasses,
        floating && floatingAlwaysTypes.has(type) && floatingAlwaysPaddedClasses
      )}
    />
  );
};
