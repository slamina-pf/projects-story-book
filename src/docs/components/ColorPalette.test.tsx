import { render } from 'vitest-browser-react';
import { describe, expect, test } from 'vitest';
import { colorNames, colorStops } from '../../tokens/colors';
import { ColorPalette, ColorScale } from './ColorPalette';

describe('ColorPalette', () => {
  test('renders a labelled scale for every palette color', async () => {
    const screen = await render(<ColorPalette />);

    expect(screen.getByRole('region').elements()).toHaveLength(colorNames.length);
    for (const name of colorNames) {
      await expect.element(screen.getByRole('heading', { name, exact: true })).toBeVisible();
    }
  });

  test('renders all 13 shades of a color, lightest to darkest', async () => {
    const screen = await render(<ColorScale name="blue" />);

    const labels = screen
      .getByRole('listitem')
      .elements()
      .map((item) => item.getAttribute('aria-label'));
    expect(labels).toEqual(colorStops.map((stop) => `blue-${stop}`));
  });

  test('shows contrast against white and black for each shade', async () => {
    const screen = await render(<ColorScale name="blue" />);

    const swatch = screen.getByRole('listitem', { name: 'blue-600' });
    await expect.element(swatch).toMatchTextContent(/on white \d+\.\d\d:1/);
    await expect.element(swatch).toMatchTextContent(/on black \d+\.\d\d:1/);
  });

  test('can be limited to a subset of colors', async () => {
    const screen = await render(<ColorPalette colors={['red', 'green']} />);

    expect(screen.getByRole('region').elements()).toHaveLength(2);
  });
});
