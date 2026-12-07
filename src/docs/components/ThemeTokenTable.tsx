import { roleDescriptions, themeColors, themeRoles, themeVar, toLabel, valueFor, type Mode, type ThemeColorName } from '../../tokens/theme';
import { roleUtility } from './themeUtilities';

// Docs-only: every role of one theme color, with its Tailwind utility, its Tailwind theme variable,
// and its light and dark values.

const Swatch = ({ token, mode }: { token: string; mode: Mode }) => (
  <span
    aria-hidden="true"
    {...(mode === 'light' ? { 'data-theme': 'light' } : {})}
    className={`${mode === 'dark' ? 'dark ' : ''}inline-block h-6 w-10 shrink-0 rounded bg-background p-1 ring-1 ring-gray-300 ring-inset`}
  >
    <span className="block h-full w-full rounded-sm" style={{ backgroundColor: `var(${token})` }} />
  </span>
);

export interface ThemeTokenTableProps {
  /** Theme color whose roles to list */
  color: ThemeColorName;
}

export const ThemeTokenTable = ({ color }: ThemeTokenTableProps) => (
  <table className="w-full border-collapse font-sans text-sm text-gray-800">
    <thead>
      <tr className="border-b border-gray-300 text-left">
        <th className="py-2 pr-4">Role</th>
        <th className="py-2 pr-4">Tailwind class</th>
        <th className="py-2 pr-4">Theme variable</th>
        <th className="py-2 pr-4">Light</th>
        <th className="py-2 pr-4">Dark</th>
        <th className="py-2">Use it for</th>
      </tr>
    </thead>
    <tbody>
      {themeRoles.map((role) => {
        const token = themeVar(color, role);
        const value = themeColors[color].roles[role];
        return (
          <tr key={role} className="border-b border-gray-200 align-middle">
            <td className="py-2 pr-4 font-semibold">{role}</td>
            <td className="py-2 pr-4 font-mono text-xs">{roleUtility(color, role)}</td>
            <td className="py-2 pr-4 font-mono text-xs">{token}</td>
            {(['light', 'dark'] as const).map((mode) => (
              <td key={mode} className="py-2 pr-4">
                <span className="inline-flex items-center gap-2 font-mono text-xs">
                  <Swatch token={token} mode={mode} />
                  {toLabel(valueFor(value, mode))}
                </span>
              </td>
            ))}
            <td className="py-2 text-gray-600">{roleDescriptions[role]}</td>
          </tr>
        );
      })}
    </tbody>
  </table>
);
