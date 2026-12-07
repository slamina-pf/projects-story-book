// Generates src/styles/typography.css from src/tokens/typography.ts.
// Run with: npm run tokens:typography
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { baseAlias, fontMono, fontSans, fontSizeNames, fontSizes, headingLineHeight } from '../src/tokens/typography.ts';

const out = fileURLToPath(new URL('../src/styles/typography.css', import.meta.url));

const lines = [
  '/* GENERATED from src/tokens/typography.ts by `npm run tokens:typography`. Do not edit by hand. */',
  '/* Typography: Bootstrap 6 (v6.0.0-alpha.2) values, as Tailwind theme variables.               */',
  '',
  '@theme static {',
  `  --font-sans: ${fontSans};`,
  `  --font-mono: ${fontMono};`,
  '',
  "  /* Bootstrap's $font-sizes replace Tailwind's text scale (text-xs … text-6xl). */",
  '  --text-*: initial;',
  ...fontSizeNames.flatMap((name) => [
    `  --text-${name}: ${fontSizes[name].size};`,
    `  --text-${name}--line-height: ${fontSizes[name].lineHeight};`
  ]),
  `  /* text-base: Tailwind's usual name for Bootstrap's ${baseAlias} */`,
  `  --text-base: var(--text-${baseAlias});`,
  `  --text-base--line-height: var(--text-${baseAlias}--line-height);`,
  '',
  `  --leading-heading: ${headingLineHeight};`,
  '}',
  ''
];

writeFileSync(out, lines.join('\n'));
console.log(`Wrote ${fontSizeNames.length} font sizes and the font stacks to ${out}`);
