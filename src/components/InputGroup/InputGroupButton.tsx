import { useContext } from 'react';
import { outlineClasses, solidClasses, type ThemeVariant } from '../variantStyles';
import { controlSizeClasses, focusClasses, joinClasses } from '../FormField/controlStyles';
import { ControlSizeContext } from '../FormField/formContext';

export interface InputGroupButtonProps {
  /** Button label */
  label: string;
  /** Visual style (same colors as Button) */
  variant?: ThemeVariant;
  /** Click handler */
  onClick?: () => void;
  /** Native button type; use "submit" to submit the surrounding form */
  type?: 'button' | 'submit';
  /** Disabled state */
  disabled?: boolean;
}

// A button with the control's metrics (Bootstrap .btn inside .input-group), in Button's colors.
export const InputGroupButton = ({ label, variant = 'secondary', onClick, type = 'button', disabled }: InputGroupButtonProps) => {
  const size = useContext(ControlSizeContext) ?? 'medium';

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={joinClasses(
        'relative inline-flex shrink-0 cursor-pointer items-center justify-center border font-sans whitespace-nowrap transition-colors disabled:cursor-default disabled:opacity-65',
        // Secondary is outlined (a real border joins the group seamlessly); the rest are solid
        variant === 'secondary' ? outlineClasses.secondary : solidClasses[variant],
        controlSizeClasses[size],
        focusClasses
      )}
    >
      {label}
    </button>
  );
};
