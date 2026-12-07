import { describe, expect, test } from 'vitest';
import { toRgb } from '../docs/utils/contrast';
import { baseColors, colorNames, colorStops, colorVar } from './colors';

// Guards against src/tokens/colors.ts and the generated src/styles/colors.css drifting apart.
// If this fails after editing colors.ts, run: npm run tokens:colors
describe('color tokens', () => {
  const root = () => getComputedStyle(document.documentElement);

  test('has the 16 Bootstrap colors with 13 shades each', () => {
    expect(colorNames).toHaveLength(16);
    expect(colorStops).toHaveLength(13);
  });

  test.each(colorNames)('every %s shade is defined as a CSS variable', (name) => {
    for (const stop of colorStops) {
      expect(root().getPropertyValue(colorVar(name, stop)).trim(), colorVar(name, stop)).not.toBe('');
    }
  });

  test.each(colorNames)('%s-500 matches the base value in colors.ts', (name) => {
    expect(toRgb(`var(${colorVar(name, 500)})`)).toEqual(toRgb(baseColors[name]));
  });

  test.each(colorNames)('%s shades get darker from 25 to 975', (name) => {
    const lightness = colorStops.map((stop) => {
      const [r, g, b] = toRgb(`var(${colorVar(name, stop)})`);
      return r + g + b;
    });
    for (let i = 1; i < lightness.length; i++) {
      expect(lightness[i], `${name}-${colorStops[i]}`).toBeLessThanOrEqual(lightness[i - 1]);
    }
  });

  test('Tailwind default palette colors are gone', () => {
    expect(root().getPropertyValue('--color-sky-500').trim()).toBe('');
    expect(root().getPropertyValue('--color-slate-500').trim()).toBe('');
  });
});
