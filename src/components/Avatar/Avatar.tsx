import { useState } from 'react';
import { initialsOf } from './initials';

export type AvatarSize = 'small' | 'medium' | 'large' | 'xlarge';

export interface AvatarProps {
  /** The person's name: gives the initials and the accessible name */
  name: string;
  /** Picture URL. Initials are shown when it's left out or fails to load */
  src?: string;
  /** Diameter: small 2rem, medium 2.5rem, large 3.5rem, xlarge 6rem */
  size?: AvatarSize;
  /** Hide it from assistive technology, when the name is already written next to it */
  decorative?: boolean;
}

const sizeClasses: Record<AvatarSize, string> = {
  small: 'size-8 text-xs',
  medium: 'size-10 text-sm',
  large: 'size-14 text-lg',
  xlarge: 'size-24 text-3xl'
};

/** A round profile picture, or the person's initials when there is no picture. */
export const Avatar = ({ name, src, size = 'medium', decorative = false }: AvatarProps) => {
  const [failedSrc, setFailedSrc] = useState<string>();
  const base = ['inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-sans', sizeClasses[size]].join(' ');
  const a11y = decorative ? { 'aria-hidden': true as const } : {};

  if (src && failedSrc !== src) {
    return (
      <span className={base} {...a11y}>
        <img src={src} alt={decorative ? '' : name} className="size-full object-cover" onError={() => setFailedSrc(src)} />
      </span>
    );
  }
  return (
    <span className={[base, 'bg-primary-bg-subtle font-medium text-primary-fg-emphasis select-none'].join(' ')} {...(decorative ? a11y : { role: 'img', 'aria-label': name })}>
      {initialsOf(name)}
    </span>
  );
};
