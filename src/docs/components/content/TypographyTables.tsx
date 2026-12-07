import { fontSizeNames, fontSizes, headingClasses, headingSizes } from '../../../tokens/typography';

// Docs-only tables generated from src/tokens/typography.ts, with live samples. Each sample uses the
// real Tailwind class, listed literally here so Tailwind generates it.

const sizeSampleClasses: Record<(typeof fontSizeNames)[number], string> = {
  xs: 'text-xs',
  sm: 'text-sm',
  md: 'text-md',
  lg: 'text-lg',
  xl: 'text-xl',
  '2xl': 'text-2xl',
  '3xl': 'text-3xl',
  '4xl': 'text-4xl',
  '5xl': 'text-5xl',
  '6xl': 'text-6xl'
};

const table = 'w-full border-collapse font-sans text-sm text-gray-800';
const th = 'border-b border-gray-300 py-2 pr-4 text-left align-bottom';
const td = 'border-b border-gray-200 py-2 pr-4 align-middle';
const code = 'font-mono text-xs';

export const FontSizeTable = () => (
  <table className={table}>
    <thead>
      <tr>
        <th className={th}>Bootstrap</th>
        <th className={th}>Tailwind</th>
        <th className={th}>Size</th>
        <th className={th}>Line height</th>
        <th className={th}>Sample</th>
      </tr>
    </thead>
    <tbody>
      {fontSizeNames.map((name) => (
        <tr key={name}>
          <td className={`${td} ${code}`}>.fs-{name}</td>
          <td className={`${td} ${code}`}>{sizeSampleClasses[name]}</td>
          <td className={`${td} ${code}`}>{fontSizes[name].size}</td>
          <td className={`${td} ${code}`}>{fontSizes[name].lineHeight}</td>
          <td className={td}>
            <span className={`${sizeSampleClasses[name]} whitespace-nowrap text-gray-900`}>Aa Bootstrap</span>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
);

export const HeadingTable = () => (
  <table className={table}>
    <thead>
      <tr>
        <th className={th}>Bootstrap</th>
        <th className={th}>Size</th>
        <th className={th}>Tailwind classes</th>
        <th className={th}>Sample</th>
      </tr>
    </thead>
    <tbody>
      {(Object.keys(headingSizes) as (keyof typeof headingSizes)[]).map((level) => (
        <tr key={level}>
          <td className={`${td} ${code}`}>
            &lt;{level}&gt; / .{level}
          </td>
          <td className={`${td} ${code}`}>{headingSizes[level]}</td>
          <td className={`${td} ${code}`}>{headingClasses[level]}</td>
          <td className={td}>
            <span className={`${headingClasses[level]} block text-gray-900`}>{level} heading</span>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
);
