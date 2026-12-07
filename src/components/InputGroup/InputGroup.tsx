import type { ReactNode } from 'react';
import type { ControlSize } from '../FormField/controlStyles';
import { ControlSizeContext } from '../FormField/formContext';

export interface InputGroupProps {
  /** Controls and addons, in order: Input, Select, InputGroupText, InputGroupButton… */
  children: ReactNode;
  /** One size for every control and addon in the group */
  size?: ControlSize;
  /** Accessible name for the group, when it isn't obvious from a FormField label */
  'aria-label'?: string;
}

/*
 * Bootstrap 6 .input-group: a flex row whose children join into one control: inner corners are
 * square, neighbours overlap by the border width, and the focused child is raised so its focus
 * ring isn't hidden by its neighbour. Controls grow, addons keep their size.
 */
const groupClasses = [
  'relative flex w-full items-stretch font-sans',
  '[&>*:not(:last-child)]:rounded-e-none [&>*:not(:first-child)]:rounded-s-none [&>*:not(:first-child)]:-ms-px',
  '[&>:is(input,select,textarea,label)]:w-[1%] [&>:is(input,select,textarea,label)]:min-w-0 [&>:is(input,select,textarea,label)]:flex-1',
  '[&>*:focus]:z-[5] [&>*:focus-within]:z-[5] [&>button]:z-[2] [&>[aria-invalid=true]]:z-[4]'
].join(' ');

export const InputGroup = ({ children, size = 'medium', 'aria-label': ariaLabel }: InputGroupProps) => (
  <div role="group" aria-label={ariaLabel} className={groupClasses}>
    <ControlSizeContext.Provider value={size}>{children}</ControlSizeContext.Provider>
  </div>
);
