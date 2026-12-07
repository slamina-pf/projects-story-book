import { render } from 'vitest-browser-react';
import { describe, expect, test } from 'vitest';
import { toRgb } from '../utils/contrast';
import { themeColorNames, themeRoles } from '../../tokens/theme';
import { ThemeColorPreview, ThemeShowcase } from './ThemeShowcase';
import { themeExamples } from './themeUtilities';

const bg = (el: Element) => toRgb(getComputedStyle(el).backgroundColor).join(',');
const fg = (el: Element) => toRgb(getComputedStyle(el).color).join(',');
const paletteRgb = (ref: string) => toRgb(`var(--color-${ref})`).join(',');

describe('ThemeShowcase', () => {
  test('renders a preview for every theme color', async () => {
    const screen = await render(<ThemeShowcase />);

    expect(screen.getByRole('region').elements()).toHaveLength(themeColorNames.length);
  });

  test('renders each theme color in a light and a dark panel', async () => {
    const screen = await render(<ThemeColorPreview name="primary" />);

    await expect.element(screen.getByRole('group', { name: 'light mode' })).toBeVisible();
    await expect.element(screen.getByRole('group', { name: 'dark mode' })).toBeVisible();
    expect(screen.getByRole('group', { name: 'dark mode' }).element().classList.contains('dark')).toBe(true);
  });

  test('the same tokens resolve to light values in one panel and dark values in the other', async () => {
    const screen = await render(<ThemeColorPreview name="primary" />);
    const light = screen.getByRole('group', { name: 'light mode' }).element();
    const dark = screen.getByRole('group', { name: 'dark mode' }).element();

    // Body background
    expect(bg(light)).toBe(paletteRgb('white'));
    expect(bg(dark)).toBe(paletteRgb('gray-900'));

    // Subtle example: bg-subtle + fg
    const lightSubtle = light.querySelector('[data-example="subtle"]')!;
    const darkSubtle = dark.querySelector('[data-example="subtle"]')!;
    expect(bg(lightSubtle)).toBe(paletteRgb('blue-100'));
    expect(fg(lightSubtle)).toBe(paletteRgb('blue-600'));
    expect(bg(darkSubtle)).toBe(paletteRgb('blue-900'));
    expect(fg(darkSubtle)).toBe(paletteRgb('blue-400'));
  });

  test('inverse flips its solid fill between modes', async () => {
    const screen = await render(<ThemeColorPreview name="inverse" />);
    const solid = (mode: string) =>
      screen.getByRole('group', { name: `${mode} mode` }).element().querySelector('[data-example="solid"]')!;

    expect(bg(solid('light'))).toBe(paletteRgb('gray-900'));
    expect(fg(solid('light'))).toBe(paletteRgb('white'));
    expect(bg(solid('dark'))).toBe(paletteRgb('gray-25'));
    expect(fg(solid('dark'))).toBe(paletteRgb('gray-900'));
  });

  test('styles the examples with the theme Tailwind utilities', async () => {
    const screen = await render(<ThemeColorPreview name="danger" />);
    const subtle = screen.getByRole('group', { name: 'light mode' }).element().querySelector('[data-example="subtle"]')!;

    for (const cls of themeExamples.danger.subtle.split(' ')) expect(subtle.classList.contains(cls), cls).toBe(true);
    expect(bg(subtle)).toBe(paletteRgb('red-100'));
  });

  test('labels every role with its value for that mode', async () => {
    const screen = await render(<ThemeColorPreview name="primary" />);

    expect(screen.getByRole('listitem').elements()).toHaveLength(themeRoles.length * 2);
    const fgChips = screen.getByRole('listitem', { name: 'primary fg', exact: true }).elements();
    expect(fgChips[0]).toMatchTextContent('text-primary-fg');
    expect(fgChips[0]).toMatchTextContent('blue-600');
    expect(fgChips[1]).toMatchTextContent('blue-400');
  });
});
