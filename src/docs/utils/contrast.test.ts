import { describe, expect, test } from 'vitest';
import { contrastRating, contrastRatio, relativeLuminance, toRgb } from './contrast';

describe('contrast helpers', () => {
  test('converts CSS colors to sRGB', () => {
    expect(toRgb('#fff')).toEqual([255, 255, 255]);
    expect(toRgb('rgb(255 0 0)')).toEqual([255, 0, 0]);
    expect(toRgb('oklch(0% 0 0)')).toEqual([0, 0, 0]);
  });

  test('resolves palette CSS variables', () => {
    expect(toRgb('var(--color-white)')).toEqual([255, 255, 255]);
    expect(toRgb('var(--color-black)')).toEqual([0, 0, 0]);
  });

  test('computes relative luminance', () => {
    expect(relativeLuminance([255, 255, 255])).toBeCloseTo(1);
    expect(relativeLuminance([0, 0, 0])).toBe(0);
  });

  test('computes WCAG contrast ratios', () => {
    expect(contrastRatio('#fff', '#000')).toBeCloseTo(21);
    expect(contrastRatio('#000', '#fff')).toBeCloseTo(21);
    expect(contrastRatio('#fff', '#fff')).toBe(1);
    // #767676 on white is the classic "just passes AA" gray
    expect(contrastRatio('#767676', '#fff')).toBeCloseTo(4.54, 1);
  });

  test('rates contrast for normal text', () => {
    expect(contrastRating(7.1)).toBe('AAA');
    expect(contrastRating(4.5)).toBe('AA');
    expect(contrastRating(4.49)).toBe('Fail');
  });
});
