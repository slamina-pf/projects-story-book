import { render } from 'vitest-browser-react';
import { describe, expect, test } from 'vitest';
import { BreakpointTable, ContainerTable, GutterTable } from './LayoutTables';

const rowText = (row: Element) => [...row.querySelectorAll('td')].map((td) => td.textContent?.trim());

describe('LayoutTables', () => {
  test('BreakpointTable lists xs plus the 5 breakpoints with their Tailwind variants', async () => {
    const screen = await render(<BreakpointTable />);
    const rows = screen.getByRole('row').elements().slice(1);

    expect(rows).toHaveLength(6);
    expect(rowText(rows[1])).toEqual(['Small', 'sm', '≥ 576px (36rem)', 'sm:', '@media (width >= 36rem)']);
  });

  test('ContainerTable reproduces Bootstrap\'s max-width table with the Tailwind classes', async () => {
    const screen = await render(<ContainerTable />);
    const rows = screen.getByRole('row').elements().slice(1);

    expect(rowText(rows[0])).toEqual(['.container', 'container', '100%', '540px', '720px', '960px', '1200px', '1440px']);
    expect(rowText(rows[2])).toEqual(['.md:container', 'w-full px-3 md:container', '100%', '100%', '720px', '960px', '1200px', '1440px']);
    expect(rowText(rows[6])).toEqual(['.container-fluid', 'w-full px-3', '100%', '100%', '100%', '100%', '100%', '100%']);
  });

  test('GutterTable maps every Bootstrap spacer to Tailwind gap classes', async () => {
    const screen = await render(<GutterTable />);
    const rows = screen.getByRole('row').elements().slice(1);

    expect(rows).toHaveLength(13);
    expect(rowText(rows[3])).toEqual(['3', '0.5rem (8px)', 'g-3 → gap-2', 'gx-3 → gap-x-2', 'gy-3 → gap-y-2']);
  });
});
