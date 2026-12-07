// CI check: the generated token CSS must be up to date with src/tokens/*.ts.
// Regenerates every token file and fails if any output differs from what was there before.
// Fix a failure by running `npm run tokens` and committing the result.
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const files = ['colors', 'theme', 'layout', 'typography'].map((name) => `src/styles/${name}.css`);
const before = Object.fromEntries(files.map((file) => [file, readFileSync(file, 'utf8')]));

execSync('npm run tokens --silent', { stdio: ['ignore', 'ignore', 'inherit'] });

const stale = files.filter((file) => readFileSync(file, 'utf8') !== before[file]);
if (stale.length) {
  console.error(`Generated token CSS was out of date (now regenerated):\n${stale.map((f) => `  - ${f}`).join('\n')}`);
  console.error('Commit the regenerated files: never edit them by hand, edit src/tokens/*.ts and run `npm run tokens`.');
  process.exit(1);
}
console.log(`Token CSS is up to date (${files.length} files).`);
