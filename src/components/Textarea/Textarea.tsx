import type { Ref, TextareaHTMLAttributes } from 'react';
import {
  controlBaseClasses,
  controlSizeClasses,
  controlValidationClasses,
  floatingControlClasses,
  joinClasses,
  type ControlSize
} from '../FormField/controlStyles';
import { useControl } from '../FormField/formContext';

export interface TextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'className' | 'style'> {
  /** Control size */
  size?: ControlSize;
  /** Invalid state (sets `aria-invalid`); usually set through FormField */
  invalid?: boolean;
  /** Valid state */
  valid?: boolean;
  /** Ref to the <textarea> element */
  ref?: Ref<HTMLTextAreaElement>;
}

// Bootstrap .form-control on a <textarea>: same frame as inputs, resizable vertically only (Reboot).
export const Textarea = ({
  size: sizeProp,
  invalid: invalidProp,
  valid: validProp,
  id: idProp,
  required: requiredProp,
  placeholder,
  ref,
  'aria-describedby': describedByProp,
  ...rest
}: TextareaProps) => {
  const { id, size, invalid, valid, required, describedBy, floating } = useControl({
    id: idProp,
    size: sizeProp,
    invalid: invalidProp,
    valid: validProp,
    required: requiredProp,
    'aria-describedby': describedByProp
  });

  return (
    <textarea
      {...rest}
      id={id}
      ref={ref}
      required={required}
      placeholder={floating ? (placeholder ?? ' ') : placeholder}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      data-valid={valid ? '' : undefined}
      className={joinClasses(
        controlBaseClasses,
        controlSizeClasses[size],
        controlValidationClasses,
        floating && floatingControlClasses,
        // Floating textareas grow from the floating height instead of being fixed to it
        floating && 'h-auto min-h-[calc(3.75rem+2px)]'
      )}
    />
  );
};
