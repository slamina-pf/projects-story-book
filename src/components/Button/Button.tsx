import { useContext, type AriaAttributes, type ReactNode } from 'react';
import { ButtonGroupContext } from '../ButtonGroup/buttonGroupContext';
import {
  appearanceClasses,
  buttonBaseClasses,
  buttonSizeClasses,
  focusRingClasses,
  type Appearance,
  type ButtonSize,
  type ThemeVariant
} from '../variantStyles';

export interface ButtonProps {
  /** Button text (for icon-only buttons it becomes the accessible name) */
  label: string;
  /** Theme color */
  variant?: ThemeVariant;
  /** Style: solid fill, outline, subtle tint, text-only, or a link */
  appearance?: Appearance | 'link';
  /** Size */
  size?: ButtonSize;
  /** Icon shown before the label */
  icon?: ReactNode;
  /** Show only the icon (square button); the label is still announced */
  iconOnly?: boolean;
  /** Toggle button: pressed state (sets `aria-pressed`) */
  pressed?: boolean;
  /** Disabled state */
  disabled?: boolean;
  /** Render as a link (<a href>) that looks like a button */
  href?: string;
  /** Native button type */
  type?: 'button' | 'submit' | 'reset';
  /** Stretch to the full width of the parent (Bootstrap block buttons) */
  fullWidth?: boolean;
  /** Subtle gradient and shadow on solid buttons (Bootstrap `.btn-styled`) */
  styled?: boolean;
  /** Click handler */
  onClick?: () => void;
  'aria-expanded'?: boolean;
  'aria-haspopup'?: AriaAttributes['aria-haspopup'];
  'aria-controls'?: string;
}

/*
 * Bootstrap 6 buttons (scss/buttons/_button.scss): control metrics (--btn-input-*), regular weight,
 * radius .5rem, border 1px, gap .375rem; disabled opacity .65; focus ring offset 1px.
 * Colors: see variantStyles.ts.
 */
const baseClasses = buttonBaseClasses;

const linkClasses = 'border-transparent bg-transparent text-link underline hover:text-link-hover';

const pressedClasses: Record<Appearance | 'link', string> = {
  solid: 'shadow-[inset_0_2px_4px_rgb(0_0_0/0.15)]',
  outline: 'shadow-[inset_0_2px_4px_rgb(0_0_0/0.15)]',
  subtle: 'shadow-[inset_0_2px_4px_rgb(0_0_0/0.15)]',
  text: 'shadow-[inset_0_2px_4px_rgb(0_0_0/0.15)]',
  link: 'font-semibold'
};

const styledClasses =
  'bg-linear-to-b from-white/[0.125] to-black/[0.075] shadow-[0_1px_2px_rgb(0_0_0/0.15),inset_0_1px_0_rgb(255_255_255/0.1)]';

const disabledClasses = 'pointer-events-none opacity-65';

export const Button = ({
  label,
  variant = 'primary',
  appearance = 'solid',
  size: sizeProp,
  icon,
  iconOnly = false,
  pressed,
  disabled = false,
  href,
  type = 'button',
  fullWidth = false,
  styled = false,
  onClick,
  'aria-expanded': ariaExpanded,
  'aria-haspopup': ariaHaspopup,
  'aria-controls': ariaControls
}: ButtonProps) => {
  const group = useContext(ButtonGroupContext);
  const size = sizeProp ?? group?.size ?? 'medium';

  const className = [
    baseClasses,
    buttonSizeClasses[size],
    appearance === 'link' ? linkClasses : appearanceClasses[appearance][variant],
    iconOnly && 'aspect-square px-0',
    fullWidth && 'w-full',
    styled && appearance === 'solid' && styledClasses,
    pressed && pressedClasses[appearance],
    disabled && disabledClasses,
    focusRingClasses
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      {icon && (
        <span aria-hidden="true" className="flex shrink-0 [&_svg]:size-[1em]">
          {icon}
        </span>
      )}
      {iconOnly ? null : label}
    </>
  );

  if (href !== undefined) {
    return (
      <a
        href={disabled ? undefined : href}
        role={disabled ? 'link' : undefined}
        aria-disabled={disabled || undefined}
        aria-label={iconOnly ? label : undefined}
        tabIndex={disabled ? -1 : undefined}
        onClick={onClick}
        className={className}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={iconOnly ? label : undefined}
      aria-pressed={pressed}
      aria-expanded={ariaExpanded}
      aria-haspopup={ariaHaspopup}
      aria-controls={ariaControls}
      className={className}
    >
      {content}
    </button>
  );
};
