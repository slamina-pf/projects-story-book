// Generates src/styles/layout.css from src/tokens/layout.ts.
// Run with: npm run tokens:layout
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { breakpointNames, breakpoints, containerMaxWidths, containerPaddingX, pxToRem } from '../src/tokens/layout.ts';

const out = fileURLToPath(new URL('../src/styles/layout.css', import.meta.url));

const lines = [
  '/* GENERATED from src/tokens/layout.ts by `npm run tokens:layout`. Do not edit by hand. */',
  '/* Layout: Bootstrap 6 (v6.0.0-alpha.2) values, as Tailwind theme variables and utilities.   */',
  '',
  "/* Breakpoints: Tailwind's sm: … 2xl: variants, at Bootstrap's widths. */",
  '@theme static {',
  '  --breakpoint-*: initial;',
  ...breakpointNames.map((name) => `  --breakpoint-${name}: ${pxToRem(breakpoints[name])}; /* ${breakpoints[name]}px */`),
  '}',
  '',
  "/* Tailwind's `container`, extended to behave like Bootstrap's .container: centered, padded, and */",
  '/* capped at Bootstrap\'s max-widths instead of the breakpoint widths.                           */',
  '@utility container {',
  '  margin-inline: auto;',
  `  padding-inline: ${containerPaddingX};`,
  ...breakpointNames.map((name) => `  @variant ${name} {\n    max-width: ${containerMaxWidths[name]}px;\n  }`),
  '}',
  ''
];

writeFileSync(out, lines.join('\n'));
console.log(`Wrote ${breakpointNames.length} breakpoints and the container utility to ${out}`);
