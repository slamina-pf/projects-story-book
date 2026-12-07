// Generates src/styles/colors.css from src/tokens/colors.ts.
// Run with: npm run tokens:colors
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { colorNames, colorStops, colorValue, colorVar } from '../src/tokens/colors.ts';

const out = fileURLToPath(new URL('../src/styles/colors.css', import.meta.url));

const lines: string[] = [
  '/* GENERATED from src/tokens/colors.ts by `npm run tokens:colors`. Do not edit by hand. */',
  '/* Palette: Bootstrap 6 (v6.0.0-alpha.2), https://getbootstrap.com/docs/6.0/customize/color/ */',
  '',
  '@theme static {',
  '  /* Drop Tailwind\'s default palette: only the colors below exist. */',
  '  --color-*: initial;',
  '',
  '  --color-white: #fff;',
  '  --color-black: #000;'
];

for (const name of colorNames) {
  lines.push('');
  for (const stop of colorStops) {
    lines.push(`  ${colorVar(name, stop)}: ${colorValue(name, stop)};`);
  }
}

lines.push('}', '');
writeFileSync(out, lines.join('\n'));
console.log(`Wrote ${colorNames.length * colorStops.length} color tokens to ${out}`);
