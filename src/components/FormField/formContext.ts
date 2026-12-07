import { createContext, useContext } from 'react';
import { joinIds, type ControlSize } from './controlStyles';

/** Provided by FormField: wires the label, description and error to the control inside. */
export interface FieldContextValue {
  id: string;
  describedBy?: string;
  invalid?: boolean;
  valid?: boolean;
  required?: boolean;
  size?: ControlSize;
}

export const FieldContext = createContext<FieldContextValue | null>(null);

/** Provided by InputGroup: one size for every control and addon in the group. */
export const ControlSizeContext = createContext<ControlSize | null>(null);

/** Provided by FloatingLabel: the control renders with floating-label spacing. */
export const FloatingContext = createContext<{ id: string } | null>(null);

export interface ControlOptions {
  id?: string;
  size?: ControlSize;
  invalid?: boolean;
  valid?: boolean;
  required?: boolean;
  'aria-describedby'?: string;
}

/** Merges a control's own props with whatever FormField / InputGroup / FloatingLabel around it provide. */
export const useControl = (options: ControlOptions) => {
  const field = useContext(FieldContext);
  const groupSize = useContext(ControlSizeContext);
  const floating = useContext(FloatingContext);

  return {
    id: options.id ?? floating?.id ?? field?.id,
    size: options.size ?? groupSize ?? field?.size ?? 'medium',
    invalid: options.invalid ?? field?.invalid ?? false,
    valid: options.valid ?? field?.valid ?? false,
    required: options.required ?? field?.required,
    describedBy: joinIds(options['aria-describedby'], field?.describedBy),
    floating: floating !== null,
    inGroup: groupSize !== null
  };
};
