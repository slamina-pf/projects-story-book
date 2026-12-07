import { render } from 'vitest-browser-react';
import { describe, expect, test } from 'vitest';
import { themeRoles } from '../../tokens/theme';
import { ThemeTokenTable } from './ThemeTokenTable';

describe('ThemeTokenTable', () => {
  test('lists all 9 roles of the theme color', async () => {
    const screen = await render(<ThemeTokenTable color="primary" />);

    expect(screen.getByRole('row').elements()).toHaveLength(themeRoles.length + 1);
    for (const role of themeRoles) {
      const variable = role === 'base' ? '--color-primary' : `--color-primary-${role}`;
      await expect.element(screen.getByRole('cell', { name: variable, exact: true })).toBeVisible();
    }
  });

  test('shows the Tailwind class for each role', async () => {
    const screen = await render(<ThemeTokenTable color="primary" />);

    for (const cls of ['bg-primary', 'text-primary-fg', 'bg-primary-bg-subtle', 'border-primary-border', 'outline-primary-focus-ring']) {
      await expect.element(screen.getByRole('cell', { name: cls, exact: true })).toBeVisible();
    }
  });

  test('shows the light and dark value of each role', async () => {
    const screen = await render(<ThemeTokenTable color="warning" />);

    const fgRow = screen.getByRole('row').filter({ hasText: /--color-warning-fg(?!-)/ });
    await expect.element(fgRow).toMatchTextContent(/yellow-700.*yellow-400/);
    const ringRow = screen.getByRole('row').filter({ hasText: '--color-warning-focus-ring' });
    await expect.element(ringRow).toMatchTextContent(/yellow-500 50% \+ background.*yellow-400 85% \+ background/);
  });
});
