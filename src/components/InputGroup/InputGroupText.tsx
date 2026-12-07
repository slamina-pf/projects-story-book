import { useContext, type ReactNode } from 'react';
import { controlSizeClasses, joinClasses } from '../FormField/controlStyles';
import { ControlSizeContext } from '../FormField/formContext';

export interface InputGroupTextProps {
  /** Text or icon shown next to the control (e.g. "@", "$", ".00", "https://") */
  children: ReactNode;
}

// Bootstrap .input-group-text: addon with the control's metrics, bg-2 background, border-color border.
export const InputGroupText = ({ children }: InputGroupTextProps) => {
  const size = useContext(ControlSizeContext) ?? 'medium';

  return (
    <span className={joinClasses('flex items-center justify-center border border-border bg-surface-2 text-center whitespace-nowrap text-foreground', controlSizeClasses[size])}>
      {children}
    </span>
  );
};
