import { render } from 'vitest-browser-react';
import { afterAll, describe, expect, test } from 'vitest';
import { page } from 'vitest/browser';
import { fontSizeNames } from '../../../tokens/typography';
import { FontSizeTable, HeadingTable } from './TypographyTables';

const cells = (row: Element) => [...row.querySelectorAll('td')].map((td) => td.textContent?.trim());

afterAll(() => page.viewport(1280, 800));

describe('FontSizeTable', () => {
  test('lists all 10 Bootstrap sizes with their Tailwind class', async () => {
    const screen = await render(<FontSizeTable />);
    const rows = screen.getByRole('row').elements().slice(1);

    expect(rows).toHaveLength(fontSizeNames.length);
    expect(cells(rows[2]).slice(0, 4)).toEqual(['.fs-md', 'text-md', '1rem', '1.5']);
  });

  test('samples use the real sizes: md is 16px and 3xl is fluid', async () => {
    const screen = await render(<FontSizeTable />);
    const sample = (cls: string) => screen.container.querySelector(`span.${cls}`)!;

    expect(getComputedStyle(sample('text-md')).fontSize).toBe('16px');

    await page.viewport(400, 800);
    const small = parseFloat(getComputedStyle(sample('text-3xl')).fontSize);
    await page.viewport(1400, 800);
    await expect.poll(() => parseFloat(getComputedStyle(sample('text-3xl')).fontSize)).toBeGreaterThan(small);
    expect(parseFloat(getComputedStyle(sample('text-3xl')).fontSize)).toBeLessThanOrEqual(40);
  });
});

describe('HeadingTable', () => {
  test('maps h1–h6 to Bootstrap sizes and Tailwind recipes', async () => {
    const screen = await render(<HeadingTable />);
    const rows = screen.getByRole('row').elements().slice(1);

    expect(rows).toHaveLength(6);
    expect(cells(rows[0]).slice(0, 3)).toEqual(['<h1> / .h1', '3xl', 'mb-1.5 text-3xl leading-heading font-medium']);
  });

  test('heading samples are medium weight with a 1.2 line height', async () => {
    const screen = await render(<HeadingTable />);
    const h5 = screen.container.querySelectorAll('tbody tr')[4].querySelector('td:last-child span')!;
    const style = getComputedStyle(h5);

    expect(style.fontWeight).toBe('500');
    expect(style.fontSize).toBe('16px');
    expect(style.lineHeight).toBe(`${16 * 1.2}px`);
  });
});
