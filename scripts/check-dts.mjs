// CI check: every relative import in the published type declarations (dist/**/*.d.ts) must resolve.
// Catches components importing from folders that aren't shipped (src/tokens, src/docs), which
// would break consumers' TypeScript. Run after `npm run build`.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'dist';
if (!existsSync(root)) {
  console.error('dist/ not found: run `npm run build` first.');
  process.exit(1);
}

const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? walk(path) : path.endsWith('.d.ts') ? [path] : [];
});

const broken = [];
const files = walk(root);
for (const file of files) {
  for (const [, spec] of readFileSync(file, 'utf8').matchAll(/from\s+['"](\.[^'"]+)['"]/g)) {
    const target = join(dirname(file), spec);
    const ok = [`${target}.d.ts`, join(target, 'index.d.ts'), target].some((candidate) => existsSync(candidate) && candidate.endsWith('.d.ts'));
    if (!ok) broken.push(`${file} → ${spec}`);
  }
}

if (broken.length) {
  console.error(`Broken imports in published type declarations:\n${broken.map((b) => `  - ${b}`).join('\n')}`);
  console.error('Components must not import from src/tokens/ or src/docs/ (see CLAUDE.md).');
  process.exit(1);
}
console.log(`Type declarations OK (${files.length} files, all relative imports resolve).`);
