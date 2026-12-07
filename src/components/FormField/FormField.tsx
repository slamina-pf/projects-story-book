import { useId, type ReactNode } from 'react';
import { joinClasses, joinIds, type ControlSize } from './controlStyles';
import { FieldContext } from './formContext';

export interface FormFieldProps {
  /** Visible label for the control */
  label: ReactNode;
  /** The control: Input, Textarea, Select, Range, InputGroup, OtpInput… (it is wired up automatically) */
  children: ReactNode;
  /** Help text under the control (Bootstrap `.form-text`), announced with the control */
  description?: ReactNode;
  /** Error message (Bootstrap `.invalid-feedback`): shown when `invalid`, or on `:user-invalid` inside a `data-validate` form */
  error?: ReactNode;
  /** Success message (Bootstrap `.valid-feedback`): shown when `valid` */
  validFeedback?: ReactNode;
  /** Server-side invalid state: red border, error shown, `aria-invalid` on the control */
  invalid?: boolean;
  /** Server-side valid state */
  valid?: boolean;
  /** Marks the control as required */
  required?: boolean;
  /** Size of the control inside */
  size?: ControlSize;
  /** Id of the control (generated when omitted) */
  id?: string;
}

// Bootstrap 6 .form-field: CSS grid, gap .5rem; label weight 500 in the body color.
// .form-text: font-size sm, color fg-2. Feedback: font-size sm, danger / success color.

export const FormField = ({ label, children, description, error, validFeedback, invalid = false, valid = false, required, size, id }: FormFieldProps) => {
  const generatedId = useId();
  const controlId = id ?? `field-${generatedId}`;
  const descriptionId = description ? `${controlId}-description` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;
  const validId = validFeedback ? `${controlId}-valid` : undefined;

  return (
    <div className="group/field grid gap-2 font-sans text-foreground">
      <label htmlFor={controlId} className="justify-self-start font-medium">
        {label}
      </label>
      <FieldContext.Provider
        value={{
          id: controlId,
          describedBy: joinIds(descriptionId, invalid && errorId, valid && validId),
          invalid,
          valid,
          required,
          size
        }}
      >
        {children}
      </FieldContext.Provider>
      {description && (
        <p id={descriptionId} className="text-sm text-fg-2">
          {description}
        </p>
      )}
      {error && (
        <p
          id={errorId}
          className={joinClasses(
            'w-full text-sm [overflow-wrap:anywhere] text-danger-fg',
            invalid ? 'block' : 'hidden in-data-validate:group-has-[:user-invalid]/field:block'
          )}
        >
          {error}
        </p>
      )}
      {validFeedback && (
        <p
          id={validId}
          className={joinClasses(
            'w-full text-sm [overflow-wrap:anywhere] text-success-fg-emphasis',
            valid ? 'block' : 'hidden in-data-[validate=valid]:group-has-[:user-valid]/field:block'
          )}
        >
          {validFeedback}
        </p>
      )}
    </div>
  );
};

export interface FormGroupProps {
  /** Group label (a <legend>), e.g. the question a set of radios answers */
  legend: ReactNode;
  /** The grouped controls: Checkbox, Radio, Switch… */
  children: ReactNode;
  /** Help text for the whole group */
  description?: ReactNode;
  /** Error for the whole group, shown when `invalid` */
  error?: ReactNode;
  /** Invalid state */
  invalid?: boolean;
}

/** Bootstrap 6 .form-group: several controls under one label, as a <fieldset> + <legend>. */
export const FormGroup = ({ legend, children, description, error, invalid = false }: FormGroupProps) => {
  const id = useId();
  const descriptionId = description ? `group-${id}-description` : undefined;
  const errorId = error && invalid ? `group-${id}-error` : undefined;

  return (
    <fieldset aria-describedby={joinIds(descriptionId, errorId)} aria-invalid={invalid || undefined} className="grid min-w-0 gap-2 font-sans text-foreground">
      <legend className="mb-2 font-medium">{legend}</legend>
      {description && (
        <p id={descriptionId} className="-mt-1 text-sm text-fg-2">
          {description}
        </p>
      )}
      {children}
      {errorId && (
        <p id={errorId} className="text-sm text-danger-fg">
          {error}
        </p>
      )}
    </fieldset>
  );
};
