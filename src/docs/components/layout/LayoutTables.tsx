import {
  breakpointLabels,
  breakpointNames,
  breakpoints,
  containerMaxWidths,
  gutterClass,
  pxToRem,
  spacerKeys,
  spacers,
  type BreakpointName
} from '../../../tokens/layout';

// Docs-only tables generated from src/tokens/layout.ts, so the docs always match the real values.

const table = 'w-full border-collapse font-sans text-sm text-gray-800';
const th = 'border-b border-gray-300 py-2 pr-4 text-left';
const td = 'border-b border-gray-200 py-2 pr-4 align-top';
const code = 'font-mono text-xs';

export const BreakpointTable = () => (
  <table className={table}>
    <thead>
      <tr>
        <th className={th}>Breakpoint</th>
        <th className={th}>Bootstrap infix</th>
        <th className={th}>Min width</th>
        <th className={th}>Tailwind variant</th>
        <th className={th}>Generated media query</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td className={td}>{breakpointLabels.xs}</td>
        <td className={td}>none</td>
        <td className={td}>&lt; 576px</td>
        <td className={td}>none (unprefixed classes)</td>
        <td className={td}>none</td>
      </tr>
      {breakpointNames.map((name) => (
        <tr key={name}>
          <td className={td}>{breakpointLabels[name]}</td>
          <td className={`${td} ${code}`}>{name}</td>
          <td className={td}>
            ≥ {breakpoints[name]}px <span className="text-gray-600">({pxToRem(breakpoints[name])})</span>
          </td>
          <td className={`${td} ${code}`}>{name}:</td>
          <td className={`${td} ${code}`}>@media (width &gt;= {pxToRem(breakpoints[name])})</td>
        </tr>
      ))}
    </tbody>
  </table>
);

const tiers = ['xs', ...breakpointNames] as const;

/** max-width of `container` / `<bp>:container` in a given tier (Bootstrap's containers table). */
const maxWidthAt = (from: BreakpointName | 'all' | 'fluid', tier: (typeof tiers)[number]) => {
  if (from === 'fluid' || tier === 'xs') return '100%';
  const tierIndex = breakpointNames.indexOf(tier);
  if (from !== 'all' && tierIndex < breakpointNames.indexOf(from)) return '100%';
  return `${containerMaxWidths[tier]}px`;
};

const containerRows: { bootstrap: string; tailwind: string; from: BreakpointName | 'all' | 'fluid' }[] = [
  { bootstrap: '.container', tailwind: 'container', from: 'all' },
  { bootstrap: '.sm:container', tailwind: 'w-full px-3 sm:container', from: 'sm' },
  { bootstrap: '.md:container', tailwind: 'w-full px-3 md:container', from: 'md' },
  { bootstrap: '.lg:container', tailwind: 'w-full px-3 lg:container', from: 'lg' },
  { bootstrap: '.xl:container', tailwind: 'w-full px-3 xl:container', from: 'xl' },
  { bootstrap: '.2xl:container', tailwind: 'w-full px-3 2xl:container', from: '2xl' },
  { bootstrap: '.container-fluid', tailwind: 'w-full px-3', from: 'fluid' }
];

export const ContainerTable = () => (
  <table className={table}>
    <thead>
      <tr>
        <th className={th}>Bootstrap</th>
        <th className={th}>Tailwind</th>
        {tiers.map((tier) => (
          <th key={tier} className={th}>
            {tier}
            <div className="text-xs font-normal text-gray-600">
              {tier === 'xs' ? '< 576px' : `≥ ${breakpoints[tier]}px`}
            </div>
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {containerRows.map((row) => (
        <tr key={row.bootstrap}>
          <td className={`${td} ${code}`}>{row.bootstrap}</td>
          <td className={`${td} ${code}`}>{row.tailwind}</td>
          {tiers.map((tier) => (
            <td key={tier} className={td}>
              {maxWidthAt(row.from, tier)}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);

export const GutterTable = () => (
  <table className={table}>
    <thead>
      <tr>
        <th className={th}>Bootstrap spacer</th>
        <th className={th}>Size</th>
        <th className={th}>Both axes</th>
        <th className={th}>Horizontal</th>
        <th className={th}>Vertical</th>
      </tr>
    </thead>
    <tbody>
      {spacerKeys.map((key) => (
        <tr key={key}>
          <td className={`${td} ${code}`}>{key}</td>
          <td className={td}>
            {spacers[key]}rem <span className="text-gray-600">({spacers[key] * 16}px)</span>
          </td>
          <td className={`${td} ${code}`}>
            g-{key} → <strong>{gutterClass(key)}</strong>
          </td>
          <td className={`${td} ${code}`}>
            gx-{key} → <strong>{gutterClass(key, 'x')}</strong>
          </td>
          <td className={`${td} ${code}`}>
            gy-{key} → <strong>{gutterClass(key, 'y')}</strong>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
);
