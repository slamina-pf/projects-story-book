import { useContext, useId, type ReactNode } from 'react';
import { joinClasses } from '../FormField/controlStyles';
import { FieldContext, FloatingContext } from '../FormField/formContext';

export interface FloatingLabelProps {
  /** The label, shown inside the control and floated up when it has a value or focus */
  label: ReactNode;
  /** One control: Input, Textarea or Select (it gets floating-label spacing automatically) */
  children: ReactNode;
  /** Keep the label floated even when the control is empty (Bootstrap .form-floating-always) */
  alwaysFloat?: boolean;
}

/*
 * Bootstrap 6 .form-floating: the label sits inside a taller control (3.75rem + borders) and floats
 * up (scale .85, translate -.5rem / .15rem) when the control is focused, filled, a select or a
 * date/time input. Here the float is a `group-has-[…]` state of the wrapper.
 */
const labelClasses = [
  'pointer-events-none absolute start-0 top-0 z-[2] flex h-full origin-[0_0] items-center border border-transparent px-[calc(0.75rem*1.25)] py-4 font-sans text-foreground/65',
  'transition-[opacity,scale,translate] duration-100 ease-in-out',
  'group-has-[:is(input,textarea):is(:focus,:not(:placeholder-shown)),select,input:is([type=date],[type=time],[type=datetime-local],[type=month],[type=week]),:autofill]/floating:scale-[0.85]',
  'group-has-[:is(input,textarea):is(:focus,:not(:placeholder-shown)),select,input:is([type=date],[type=time],[type=datetime-local],[type=month],[type=week]),:autofill]/floating:-translate-y-2',
  'group-has-[:is(input,textarea):is(:focus,:not(:placeholder-shown)),select,input:is([type=date],[type=time],[type=datetime-local],[type=month],[type=week]),:autofill]/floating:translate-x-[0.15rem]',
  'group-has-[textarea]/floating:items-start',
  'group-has-[:disabled]/floating:text-fg-3'
].join(' ');

const alwaysClasses = 'scale-[0.85] -translate-y-2 translate-x-[0.15rem] [&~*]:placeholder:text-fg-3!';

export const FloatingLabel = ({ label, children, alwaysFloat = false }: FloatingLabelProps) => {
  const field = useContext(FieldContext);
  const generatedId = useId();
  const id = field?.id ?? `floating-${generatedId}`;

  return (
    <div className="group/floating relative w-full">
      <label htmlFor={id} className={joinClasses(labelClasses, alwaysFloat && alwaysClasses)}>
        {label}
      </label>
      <FloatingContext.Provider value={{ id }}>{children}</FloatingContext.Provider>
    </div>
  );
};
