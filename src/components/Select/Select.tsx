import type { ReactNode, Ref, SelectHTMLAttributes } from 'react';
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

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size' | 'className' | 'style'> {
  /** The <option> and <optgroup> elements */
  children: ReactNode;
  /** Control size */
  size?: ControlSize;
  /** Number of visible rows (the native `size` attribute); more than 1 shows a list box */
  visibleRows?: number;
  /** Invalid state (sets `aria-invalid`); usually set through FormField */
  invalid?: boolean;
  /** Valid state */
  valid?: boolean;
  /** Ref to the <select> element */
  ref?: Ref<HTMLSelectElement>;
}

// Bootstrap select.form-control: the control frame plus a chevron (16×12 at right .75rem center),
// with room for it on the end side. Lists (`multiple` or more than one visible row) have no chevron.
const chevronClasses =
  'pe-9 bg-[url(data:image/svg+xml,%3csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%2016%2016%27%3e%3cpath%20fill=%27none%27%20stroke=%27%2300000080%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%20stroke-width=%272%27%20d=%27m2%205%206%206%206-6%27/%3e%3c/svg%3e)] dark:bg-[url(data:image/svg+xml,%3csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%2016%2016%27%3e%3cpath%20fill=%27none%27%20stroke=%27%23ffffff80%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%20stroke-width=%272%27%20d=%27m2%205%206%206%206-6%27/%3e%3c/svg%3e)] bg-[length:16px_12px] bg-[position:right_0.75rem_center] bg-no-repeat';

export const Select = ({
  children,
  size: sizeProp,
  visibleRows,
  invalid: invalidProp,
  valid: validProp,
  id: idProp,
  required: requiredProp,
  multiple,
  ref,
  'aria-describedby': describedByProp,
  ...rest
}: SelectProps) => {
  const { id, size, invalid, valid, required, describedBy, floating } = useControl({
    id: idProp,
    size: sizeProp,
    invalid: invalidProp,
    valid: validProp,
    required: requiredProp,
    'aria-describedby': describedByProp
  });
  const isList = multiple || (visibleRows !== undefined && visibleRows > 1);

  return (
    <select
      {...rest}
      id={id}
      ref={ref}
      required={required}
      multiple={multiple}
      size={visibleRows}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      data-valid={valid ? '' : undefined}
      className={joinClasses(
        controlBaseClasses,
        controlSizeClasses[size],
        controlValidationClasses,
        !isList && chevronClasses,
        floating && floatingControlClasses,
        floating && floatingAlwaysPaddedClasses
      )}
    >
      {children}
    </select>
  );
};
