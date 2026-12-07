import { render } from 'vitest-browser-react';
import { describe, expect, test } from 'vitest';
import { ThemeColors } from './ThemeColors';
import { themeColors } from './themeColorMap';

describe('ThemeColors', () => {
  test('lists every theme variant with its palette color and a live example', async () => {
    const screen = await render(<ThemeColors />);

    expect(screen.getByRole('row').elements()).toHaveLength(themeColors.length + 1);
    for (const { variant } of themeColors) {
      await expect.element(screen.getByRole('button', { name: variant, exact: true })).toBeVisible();
    }
    expect(screen.getByRole('alert').elements()).toHaveLength(themeColors.length);
  });

  test('maps variants to the Bootstrap theme colors', () => {
    expect(Object.fromEntries(themeColors.map(({ variant, color }) => [variant, color]))).toEqual({
      primary: 'blue',
      secondary: 'gray',
      success: 'green',
      danger: 'red',
      warning: 'yellow',
      info: 'cyan'
    });
  });
});
