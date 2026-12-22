import { flushSync } from 'react-dom';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { render } from 'vitest-browser-react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { ThemeProvider } from '../../theme/ThemeProvider';
import { themeScript } from '../../theme/themeScript';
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

  test('hydrates server HTML without a mismatch when the stored theme is dark', async () => {
    const app = (
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    );
    // What a server renders: it can't see localStorage, so the switch is off.
    const container = document.createElement('div');
    container.innerHTML = renderToString(app);
    document.body.append(container);
    expect(container.querySelector('[role="switch"]')?.getAttribute('aria-checked')).toBe('false');

    localStorage.setItem('psb:theme', 'dark');
    const onRecoverableError = vi.fn();
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const root = flushSync(() => hydrateRoot(container, app, { onRecoverableError }));
    try {
      await vi.waitFor(() => expect(container.querySelector('[role="switch"]')?.getAttribute('aria-checked')).toBe('true'));
      expect(onRecoverableError).not.toHaveBeenCalled();
      expect(consoleError).not.toHaveBeenCalled();
      expect(document.documentElement.classList.contains('dark')).toBe(true);
    } finally {
      consoleError.mockRestore();
      root.unmount();
      container.remove();
    }
  });

  test('follows a theme change made in another tab', async () => {
    const screen = await renderToggle();
    localStorage.setItem('psb:theme', 'dark');
    window.dispatchEvent(new StorageEvent('storage', { key: 'psb:theme', newValue: 'dark' }));
    await expect.element(screen.getByRole('switch', { name: 'Toggle dark mode' })).toHaveAttribute('aria-checked', 'true');
  });

  test('themeScript applies the stored theme to <html> before React runs', () => {
    localStorage.setItem('psb:theme', 'dark');
    new Function(themeScript)();
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    localStorage.setItem('psb:theme', 'light');
    new Function(themeScript)();
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });
});
