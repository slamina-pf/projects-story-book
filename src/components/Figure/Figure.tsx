import type { ReactNode } from 'react';

export interface FigureProps {
  /** Image URL */
  src: string;
  /** Alternative text describing the image; the caption doesn't replace it */
  alt: string;
  /** Caption shown under the image */
  caption: ReactNode;
  /** Intrinsic image width in px */
  width?: number;
  /** Intrinsic image height in px */
  height?: number;
  /** Horizontal alignment of the caption */
  captionAlign?: 'start' | 'center' | 'end';
  /** Rounded image corners */
  rounded?: boolean;
}

// Bootstrap 6 .figure: flex column with gap .5rem; .figure-caption: font-size sm, color fg-3.
// Images in a figure are fluid: Tailwind's Preflight already gives every <img> max-width 100%.
const captionAlignClasses: Record<NonNullable<FigureProps['captionAlign']>, string> = {
  start: 'text-start',
  center: 'text-center',
  end: 'text-end'
};

export const Figure = ({ src, alt, caption, width, height, captionAlign = 'start', rounded = false }: FigureProps) => {
  return (
    <figure className="m-0 inline-flex max-w-full flex-col gap-2">
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        className={rounded ? 'rounded-lg' : undefined}
      />
      <figcaption className={['font-sans text-sm text-fg-3', captionAlignClasses[captionAlign]].join(' ')}>{caption}</figcaption>
    </figure>
  );
};
