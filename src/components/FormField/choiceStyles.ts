/*
 * Shared by Checkbox, Radio and Switch: Bootstrap 6 .form-field two-column layout
 * (control | label + description) and .form-field-card.
 */
import type { ControlSize } from './controlStyles';

/** Control column + content column (Bootstrap: grid-template-columns auto 1fr, column-gap .5rem). */
export const choiceLayoutClasses = 'grid grid-cols-[auto_1fr] items-start gap-x-2 font-sans text-foreground';

/** Bootstrap .form-field-card: padded, rounded (radius-7), tinted on hover and when checked. */
export const choiceCardClasses =
  'relative rounded-xl border border-transparent p-3 hover:bg-surface-1 has-checked:border-border has-checked:bg-surface-1 has-indeterminate:border-border has-indeterminate:bg-surface-1';

/** In a card, the label stretches over the whole card so any click toggles the control. */
export const choiceCardLabelClasses = "before:absolute before:inset-0 before:content-['']";

/** Bootstrap: .check-sm / -lg also change the label size (font-size sm / lg). */
export const choiceLabelSizeClasses: Record<ControlSize, string> = {
  small: 'text-sm',
  medium: 'text-md',
  large: 'text-lg'
};

export const choiceDescriptionClasses = 'col-start-2 text-sm text-fg-2';
