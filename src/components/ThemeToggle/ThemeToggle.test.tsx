import { render } from 'vitest-browser-react';
import { beforeEach, describe, expect, test } from 'vitest';
import { ThemeProvider } from '../../theme/ThemeProvider';
import { ThemeToggle } from './ThemeToggle';

const renderToggle = () =>
  render(
    <ThemeProvider>
      <ThemeToggle />
    </ThemeProvider>
  );

describe('ThemeToggle', () => {
  beforeEach(() => {
    // ThemeProvider reads/writes localStorage and the <html> class; start every test from light mode.
    localStorage.setItem('psb:theme', 'light');
    document.documentElement.classList.remove('dark');
  });

  test('renders a labelled switch that is off in light mode', async () => {
    const screen = await renderToggle();

    const toggle = screen.getByRole('switch', { name: 'Toggle dark mode' });
    await expect.element(toggle).toBeVisible();
    await expect.element(toggle).toHaveAttribute('aria-checked', 'false');
  });

  test('switches to dark mode on click and back on a second click', async () => {
    const screen = await renderToggle();
    const toggle = screen.getByRole('switch', { name: 'Toggle dark mode' });

    await toggle.click();
    await expect.element(toggle).toHaveAttribute('aria-checked', 'true');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('psb:theme')).toBe('dark');

    await toggle.click();
    await expect.element(toggle).toHaveAttribute('aria-checked', 'false');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  test('starts checked when the stored theme is dark', async () => {
    localStorage.setItem('psb:theme', 'dark');
    const screen = await renderToggle();

    await expect
      .element(screen.getByRole('switch', { name: 'Toggle dark mode' }))
      .toHaveAttribute('aria-checked', 'true');
  });
});
