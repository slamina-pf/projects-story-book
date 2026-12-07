/**
 * Re-indents one-tag-per-line markup by nesting depth. MDX strips the leading whitespace of
 * multi-line strings, so the examples are written flat and indented here for display.
 */
export const indentHtml = (code: string) => {
  let depth = 0;
  return code
    .trim()
    .split('\n')
    .map((raw) => {
      const line = raw.trim();
      if (line.startsWith('</')) depth = Math.max(0, depth - 1);
      const out = `${'  '.repeat(depth)}${line}`;
      const opensBlock = line.startsWith('<') && !line.startsWith('</') && !line.includes('</') && !line.endsWith('/>');
      if (opensBlock) depth++;
      return out;
    })
    .join('\n');
};
