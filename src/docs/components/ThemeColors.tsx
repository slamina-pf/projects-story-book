import { Alert } from '../../components/Alert/Alert';
import { Button } from '../../components/Button/Button';
import { themeColors } from './themeColorMap';

// Docs-only: how the library's variants map onto the Bootstrap palette (data in ./themeColorMap.ts).

/** Table of the library's theme variants with live examples of each. */
export const ThemeColors = () => (
  <table className="w-full border-collapse font-sans text-sm text-gray-800">
    <thead>
      <tr className="border-b border-gray-300 text-left">
        <th className="py-2 pr-4">Variant</th>
        <th className="py-2 pr-4">Palette color</th>
        <th className="py-2 pr-4">Solid (Button)</th>
        <th className="py-2 pr-4">Subtle (Alert, Badge)</th>
        <th className="py-2">Example</th>
      </tr>
    </thead>
    <tbody>
      {themeColors.map(({ variant, color, solid, purpose }) => (
        <tr key={variant} className="border-b border-gray-200 align-middle">
          <td className="py-3 pr-4">
            <code>{variant}</code>
            <div className="text-xs text-gray-600">{purpose}</div>
          </td>
          <td className="py-3 pr-4">
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-block h-4 w-4 rounded-full border border-gray-300"
                style={{ backgroundColor: `var(--color-${color}-500)` }}
              />
              <code>{color}</code>
            </span>
          </td>
          <td className="py-3 pr-4 font-mono text-xs">{solid}</td>
          <td className="py-3 pr-4 font-mono text-xs">
            bg-{color}-100 · text-{color}-800 · border-{color}-300
            <div className="text-gray-600">dark: bg-{color}-900 · text-{color}-200 · border-{color}-600</div>
          </td>
          <td className="flex flex-col items-start gap-2 py-3">
            <Button label={variant} variant={variant} size="small" />
            <Alert message={variant} variant={variant} />
          </td>
        </tr>
      ))}
    </tbody>
  </table>
);
