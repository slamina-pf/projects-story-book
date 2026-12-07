// Generates src/styles/theme.css from src/tokens/theme.ts.
// Run with: npm run tokens:theme
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  bodyTokens,
  themeColorNames,
  themeColors,
  themeRoles,
  themeVar,
  toCss,
  valueFor,
  type Mode
} from '../src/tokens/theme.ts';

const out = fileURLToPath(new URL('../src/styles/theme.css', import.meta.url));

const declarations = (mode: Mode) => {
  const lines: string[] = [];
  for (const [name, value] of Object.entries(bodyTokens)) {
    lines.push(`  --color-${name}: ${toCss(valueFor(value, mode))};`);
  }
  for (const name of themeColorNames) {
    lines.push('');
    for (const role of themeRoles) {
      lines.push(`  ${themeVar(name, role)}: ${toCss(valueFor(themeColors[name].roles[role], mode))};`);
    }
  }
  return lines;
};

const lines = [
  '/* GENERATED from src/tokens/theme.ts by `npm run tokens:theme`. Do not edit by hand. */',
  '/* Theme: Bootstrap 6 (v6.0.0-alpha.2) values, as Tailwind theme variables:                */',
  '/*   bg-primary-bg, text-primary-fg, bg-primary-bg-subtle, border-primary-border, …        */',
  '/*   bg-background, text-foreground                                                         */',
  '',
  '/* Light mode: Tailwind theme defaults (generate the utilities). */',
  '@theme static {',
  ...declarations('light'),
  '}',
  '',
  "/* Dark mode: same variables, dark values. `.dark` is set on <html> by ThemeProvider and is the */",
  "/* class Tailwind's `dark:` variant uses. data-theme forces a mode for one subtree.           */",
  ".dark,\n[data-theme='dark'] {",
  ...declarations('dark'),
  '}',
  '',
  "[data-theme='light'] {",
  ...declarations('light'),
  '}',
  ''
];

writeFileSync(out, lines.join('\n'));
console.log(
  `Wrote ${themeColorNames.length * themeRoles.length + Object.keys(bodyTokens).length} theme tokens (light + dark) to ${out}`
);
