export interface ImageProps {
  /** Image URL */
  src: string;
  /** Alternative text describing the image; use an empty string for purely decorative images */
  alt: string;
  /** Intrinsic width in px (reserves space and prevents layout shift) */
  width?: number;
  /** Intrinsic height in px */
  height?: number;
  /** Framed look: padding, 1px border, rounded corners and a soft shadow (Bootstrap `.img-thumbnail`) */
  thumbnail?: boolean;
  /** Rounded corners (Bootstrap `.rounded`) */
  rounded?: boolean;
  /** Native lazy loading */
  loading?: 'lazy' | 'eager';
}

// Images are always fluid: Tailwind's Preflight already gives every <img> `max-width: 100%;
// height: auto`, which is exactly Bootstrap's opt-in `.img-fluid`. (Opt out with `max-w-none`.)
// Bootstrap 6 thumbnail: padding .25rem, bg-body, 1px border-color border, radius .5rem,
// box-shadow-sm (two layers).
const thumbnailClasses =
  'rounded-lg border border-border bg-background p-1 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_2px_6px_-1px_rgb(0_0_0/0.05)]';

export const Image = ({ src, alt, width, height, thumbnail = false, rounded = false, loading }: ImageProps) => {
  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      className={[thumbnail ? thumbnailClasses : '', rounded && !thumbnail ? 'rounded-lg' : ''].filter(Boolean).join(' ') || undefined}
    />
  );
};
