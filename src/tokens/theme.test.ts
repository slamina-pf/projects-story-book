import { afterEach, describe, expect, test } from 'vitest';
import { toRgb } from '../docs/utils/contrast';
import { bodyTokens, themeColorNames, themeColors, themeRoles, themeVar, toCss, valueFor, type Mode } from './theme';

// Guards src/tokens/theme.ts against the generated src/styles/theme.css, and checks that the
// tokens switch between light and dark mode. If the drift test fails, run: npm run tokens:theme

const boxes: HTMLElement[] = [];

/** A container in the given mode: data-theme="light", or the `dark` class (as ThemeProvider sets on <html>). */
const modeBox = (mode: Mode, parent: HTMLElement = document.body) => {
  const box = document.createElement('div');
  if (mode === 'light') box.dataset.theme = 'light';
  else box.className = 'dark';
  parent.appendChild(box);
  boxes.push(box);
  return box;
};

/** Resolves a CSS color inside `container` (so theme variables use that container's mode) to "r,g,b". */
const rgbIn = (container: HTMLElement, cssColor: string) => {
  const probe = document.createElement('span');
  probe.style.color = cssColor;
  container.appendChild(probe);
  const computed = getComputedStyle(probe).color;
  probe.remove();
  return toRgb(computed).join(',');
};

const rawVar = (container: HTMLElement, name: string) => getComputedStyle(container).getPropertyValue(name).trim();

afterEach(() => {
  boxes.splice(0).forEach((box) => box.remove());
});

describe('theme tokens', () => {
  test('are Tailwind color variables: --color-<theme> for base, --color-<theme>-<role> otherwise', () => {
    expect(themeVar('primary', 'base')).toBe('--color-primary');
    expect(themeVar('primary', 'bg-subtle')).toBe('--color-primary-bg-subtle');
  });

  test('has the 8 Bootstrap theme colors with 9 roles each', () => {
    expect(themeColorNames).toEqual(['primary', 'accent', 'success', 'danger', 'warning', 'info', 'inverse', 'secondary']);
    expect(themeRoles).toHaveLength(9);
  });

  test.each(['light', 'dark'] as const)('every token is defined in %s mode', (mode) => {
    const box = modeBox(mode);
    const missing = [
      ...Object.keys(bodyTokens).map((name) => `--color-${name}`),
      ...themeColorNames.flatMap((name) => themeRoles.map((role) => themeVar(name, role)))
    ].filter((name) => rawVar(box, name) === '');
    expect(missing).toEqual([]);
  });

  test.each(['light', 'dark'] as const)('generated CSS matches theme.ts in %s mode', (mode) => {
    const box = modeBox(mode);
    const drift: string[] = [];
    for (const name of themeColorNames) {
      for (const role of themeRoles) {
        const expected = rgbIn(box, toCss(valueFor(themeColors[name].roles[role], mode)));
        const actual = rgbIn(box, `var(${themeVar(name, role)})`);
        if (actual !== expected) drift.push(`${themeVar(name, role)}: ${actual} ≠ ${expected}`);
      }
    }
    expect(drift).toEqual([]);
  });

  test('roles switch between light and dark values', () => {
    const light = modeBox('light');
    const dark = modeBox('dark');
    const cases: [string, string, string][] = [
      ['--color-primary-fg', 'blue-600', 'blue-400'],
      ['--color-primary-bg-subtle', 'blue-100', 'blue-900'],
      ['--color-warning-fg', 'yellow-700', 'yellow-400'],
      ['--color-inverse-bg', 'gray-900', 'gray-25'],
      ['--color-inverse-contrast', 'white', 'gray-900'],
      ['--color-secondary-bg', 'gray-100', 'gray-600'],
      ['--color-background', 'white', 'gray-900']
    ];
    for (const [token, lightRef, darkRef] of cases) {
      expect(rgbIn(light, `var(${token})`), `${token} light`).toBe(rgbIn(light, `var(--color-${lightRef})`));
      expect(rgbIn(dark, `var(${token})`), `${token} dark`).toBe(rgbIn(dark, `var(--color-${darkRef})`));
    }
  });

  test('base and bg of standard colors are the same in both modes', () => {
    const light = modeBox('light');
    const dark = modeBox('dark');
    expect(rgbIn(light, 'var(--color-primary-bg)')).toBe(rgbIn(dark, 'var(--color-primary-bg)'));
    expect(rgbIn(light, 'var(--color-danger)')).toBe(rgbIn(dark, 'var(--color-danger)'));
  });

  test('data-theme="light" inside a dark subtree forces light values', () => {
    const dark = modeBox('dark');
    const nestedLight = modeBox('light', dark);
    expect(rgbIn(nestedLight, 'var(--color-primary-fg)')).toBe(rgbIn(nestedLight, 'var(--color-blue-600)'));
  });

  test('focus rings are mixed with the body background of their own mode', () => {
    const light = modeBox('light');
    const dark = modeBox('dark');
    expect(rgbIn(light, 'var(--color-primary-focus-ring)')).toBe(
      rgbIn(light, 'color-mix(in oklch, var(--color-blue-500) 50%, var(--color-white))')
    );
    expect(rgbIn(dark, 'var(--color-primary-focus-ring)')).toBe(
      rgbIn(dark, 'color-mix(in oklch, var(--color-blue-500) 75%, var(--color-gray-900))')
    );
  });
});
