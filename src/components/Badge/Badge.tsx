import type { ReactNode } from 'react';
import { staticOutlineClasses, staticSolidClasses, staticSubtleClasses, type ThemeVariant } from '../variantStyles';

export interface BadgeProps {
  /** Badge content (a label or a count) */
  label: ReactNode;
  /** Theme color */
  variant?: ThemeVariant;
  /** Style: solid fill (default), subtle tint, or outline */
  appearance?: 'solid' | 'subtle' | 'outline';
  /** Fully rounded ends */
  pill?: boolean;
  /** Size: `medium` scales with the surrounding text, `large` is roomier */
  size?: 'medium' | 'large';
  /** Extra text for screen readers only, e.g. "unread messages" after a count */
  srLabel?: string;
}

/*
 * Bootstrap 6 .badge (scss/_badge.scss): inline-flex, gap .375em, padding .25em .625em, font-size
 * .75em of the parent (at least 12px), semibold, line-height 1, min-height 1.375rem, radius .75rem.
 * Solid by default; `.badge-subtle` and `.badge-outline` modifiers. `.badge-lg`: padding .5rem 1rem.
 */
const appearanceMap = { solid: staticSolidClasses, subtle: staticSubtleClasses, outline: staticOutlineClasses };

const sizeClasses: Record<NonNullable<BadgeProps['size']>, string> = {
  medium: 'px-[0.625em] py-[0.25em]',
  large: 'px-4 py-2'
};

export const Badge = ({ label, variant = 'primary', appearance = 'solid', pill = false, size = 'medium', srLabel }: BadgeProps) => {
  return (
    <span
      className={[
        'inline-flex min-h-[1.375rem] items-center justify-center gap-[0.375em] border font-sans text-[max(12px,0.75em)] leading-none font-semibold whitespace-nowrap',
        pill ? 'rounded-full' : 'rounded-xl',
        sizeClasses[size],
        appearanceMap[appearance][variant]
      ].join(' ')}
    >
      {label}
      {srLabel && <span className="sr-only">{` ${srLabel}`}</span>}
    </span>
  );
};
