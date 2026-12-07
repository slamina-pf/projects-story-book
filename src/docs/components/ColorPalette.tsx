import { useMemo } from 'react';
import { colorNames, colorStops, colorVar, type ColorName, type ColorStop } from '../../tokens/colors';
import { contrastRatio, contrastRating, resolveColor } from '../utils/contrast';

// Docs-only components for "Customize › Color". Not part of the library's public API.
// Docs pages always render on a light surface, so these use fixed colors instead of `dark:` variants.

interface SwatchInfo {
  value: string;
  onWhite: number;
  onBlack: number;
}

const measure = (name: ColorName, stop: ColorStop): SwatchInfo => {
  const color = `var(${colorVar(name, stop)})`;
  return {
    value: resolveColor(color),
    onWhite: contrastRatio(color, 'var(--color-white)'),
    onBlack: contrastRatio(color, 'var(--color-black)')
  };
};

const formatRatio = (ratio: number) => `${ratio.toFixed(2)}:1`;

export interface ColorSwatchProps {
  /** Palette color name */
  name: ColorName;
  /** Shade */
  stop: ColorStop;
}

/** One shade: the color, its Tailwind class, its computed value, and its contrast against white and black. */
export const ColorSwatch = ({ name, stop }: ColorSwatchProps) => {
  // Reads computed styles from the DOM; docs pages only render in the browser.
  const info = useMemo(() => measure(name, stop), [name, stop]);

  const textColor = info.onBlack > info.onWhite ? 'var(--color-black)' : 'var(--color-white)';

  return (
    <li
      aria-label={`${name}-${stop}`}
      className="flex min-h-14 items-center justify-between gap-4 px-3 py-2 font-mono text-xs"
      style={{ backgroundColor: `var(${colorVar(name, stop)})`, color: textColor }}
    >
      <span className="font-semibold">
        {stop === 500 ? <strong>{`${name}-${stop}`}</strong> : `${name}-${stop}`}
      </span>
      <span className="flex flex-col items-end gap-0.5 text-right">
        <span title="Computed value">{info.value}</span>
        <span>
          <span title="Contrast with white text">
            on white {formatRatio(info.onWhite)} {contrastRating(info.onWhite)}
          </span>
          {' · '}
          <span title="Contrast with black text">
            on black {formatRatio(info.onBlack)} {contrastRating(info.onBlack)}
          </span>
        </span>
      </span>
    </li>
  );
};

export interface ColorScaleProps {
  /** Palette color name */
  name: ColorName;
}

/** All 13 shades of one color, lightest to darkest. */
export const ColorScale = ({ name }: ColorScaleProps) => (
  <section aria-labelledby={`color-${name}`} className="min-w-0">
    <h3 id={`color-${name}`} className="mb-2 font-sans text-sm font-semibold capitalize text-gray-900">
      {name}
    </h3>
    <ul className="m-0 list-none overflow-hidden rounded-lg border border-gray-200 p-0">
      {colorStops.map((stop) => (
        <ColorSwatch key={stop} name={name} stop={stop} />
      ))}
    </ul>
  </section>
);

export interface ColorPaletteProps {
  /** Colors to show; defaults to the whole palette */
  colors?: ColorName[];
}

/** The full palette: one scale per color, in a responsive grid. */
export const ColorPalette = ({ colors = colorNames }: ColorPaletteProps) => (
  <div className="grid grid-cols-[repeat(auto-fill,minmax(20rem,1fr))] gap-6">
    {colors.map((name) => (
      <ColorScale key={name} name={name} />
    ))}
  </div>
);
