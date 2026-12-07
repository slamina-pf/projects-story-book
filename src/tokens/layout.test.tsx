import { render } from 'vitest-browser-react';
import { afterAll, describe, expect, test } from 'vitest';
import { page } from 'vitest/browser';
import {
  breakpointNames,
  breakpoints,
  containerMaxWidths,
  gutterClass,
  pxToRem,
  spacerKeys,
  spacers,
  tailwindSpacing
} from './layout';

// Checks the generated src/styles/layout.css (Bootstrap 6 layout values as Tailwind) in a real
// browser at real viewport widths. If the drift test fails, run: npm run tokens:layout

const atWidth = (width: number) => page.viewport(width, 800);

afterAll(() => page.viewport(1280, 800));

describe('breakpoints', () => {
  test('Tailwind breakpoint variables match layout.ts', () => {
    const root = getComputedStyle(document.documentElement);
    for (const name of breakpointNames) {
      expect(root.getPropertyValue(`--breakpoint-${name}`).trim(), name).toBe(pxToRem(breakpoints[name]));
    }
  });

  test('sm is Bootstrap\'s 576px (Tailwind\'s default is 640px)', () => {
    expect(breakpoints.sm).toBe(576);
  });

  // One element per breakpoint, visible only from that breakpoint up. Classes are written out in
  // full so Tailwind generates them.
  const probes = (
    <div>
      <span data-bp="sm" className="hidden sm:inline">sm</span>
      <span data-bp="md" className="hidden md:inline">md</span>
      <span data-bp="lg" className="hidden lg:inline">lg</span>
      <span data-bp="xl" className="hidden xl:inline">xl</span>
      <span data-bp="2xl" className="hidden 2xl:inline">2xl</span>
    </div>
  );

  test.each(breakpointNames)('%s: variants apply from exactly its min-width', async (name) => {
    const screen = await render(probes);
    const probe = () => screen.container.querySelector(`[data-bp="${name}"]`)!;

    await atWidth(breakpoints[name] - 1);
    await expect.poll(() => getComputedStyle(probe()).display).toBe('none');

    await atWidth(breakpoints[name]);
    await expect.poll(() => getComputedStyle(probe()).display).toBe('inline');
  });
});

describe('container', () => {
  const cases: [number, string][] = [
    [500, 'none'],
    [600, `${containerMaxWidths.sm}px`],
    [800, `${containerMaxWidths.md}px`],
    [1100, `${containerMaxWidths.lg}px`],
    [1300, `${containerMaxWidths.xl}px`],
    [1600, `${containerMaxWidths['2xl']}px`]
  ];

  test.each(cases)('at %ipx the container max-width is %s (Bootstrap, not the breakpoint width)', async (width, max) => {
    await atWidth(width);
    const screen = await render(<div className="container">content</div>);
    const el = screen.container.querySelector('.container')!;

    await expect.poll(() => getComputedStyle(el).maxWidth).toBe(max);
  });

  test('is centered and padded like Bootstrap\'s .container', async () => {
    await atWidth(1300);
    const screen = await render(<div className="container">content</div>);
    const style = getComputedStyle(screen.container.querySelector('.container')!);

    expect(style.width).toBe('1200px');
    expect(style.paddingLeft).toBe('12px');
    expect(style.paddingRight).toBe('12px');
    expect(style.marginLeft).toBe(style.marginRight);
  });

  test('responsive container (Bootstrap .md:container = w-full px-3 md:container)', async () => {
    const ui = <div className="w-full px-3 md:container">content</div>;

    await atWidth(700);
    let screen = await render(ui);
    let el = screen.container.firstElementChild!;
    expect(getComputedStyle(el).maxWidth).toBe('none');
    expect(getComputedStyle(el).paddingLeft).toBe('12px');

    await atWidth(800);
    screen = await render(ui);
    el = screen.container.firstElementChild!;
    await expect.poll(() => getComputedStyle(el).maxWidth).toBe('720px');
  });
});

describe('grid (Bootstrap grid → Tailwind CSS grid)', () => {
  test('col-span-4 in a 12-column gap-6 grid has Bootstrap\'s column width', async () => {
    await atWidth(1300);
    const screen = await render(
      <div style={{ width: 960 }} className="grid grid-cols-12 gap-6">
        <div className="col-span-4">a</div>
        <div className="col-span-4">b</div>
        <div className="col-span-4">c</div>
      </div>
    );
    const cells = [...screen.container.querySelectorAll('.col-span-4')];
    const gap = 24;
    // Bootstrap 6: (row width + gap) × span / 12 − gap
    const expected = ((960 + gap) * 4) / 12 - gap;
    for (const cell of cells) expect(cell.getBoundingClientRect().width).toBeCloseTo(expected, 1);
  });

  test('stacked to horizontal: col-span-12 md:col-span-6 switches at 768px', async () => {
    const ui = (
      <div style={{ width: 600 }} className="grid grid-cols-12 gap-6">
        <div className="col-span-12 md:col-span-6">a</div>
      </div>
    );

    await atWidth(767);
    let screen = await render(ui);
    expect(screen.container.querySelector('.col-span-12')!.getBoundingClientRect().width).toBeCloseTo(600, 0);

    await atWidth(768);
    screen = await render(ui);
    await expect
      .poll(() => screen.container.querySelector('.col-span-12')!.getBoundingClientRect().width)
      .toBeCloseTo((600 - 24) / 2, 0);
  });
});

describe('gutters (Bootstrap spacers → Tailwind gap)', () => {
  test('every Bootstrap spacer maps onto the Tailwind spacing scale', () => {
    expect(gutterClass(0)).toBe('gap-0');
    expect(gutterClass(2)).toBe('gap-1.5');
    expect(gutterClass(3)).toBe('gap-2');
    expect(gutterClass(3, 'x')).toBe('gap-x-2');
    expect(gutterClass(5, 'y')).toBe('gap-y-4');
    expect(gutterClass(12)).toBe('gap-12');
    for (const key of spacerKeys) expect(Number(tailwindSpacing(key)) * 0.25).toBe(spacers[key]);
  });

  test('the default gutter gap-6 is Bootstrap\'s 1.5rem', async () => {
    const screen = await render(<div className="grid gap-6">x</div>);
    expect(getComputedStyle(screen.container.firstElementChild!).columnGap).toBe('24px');
  });
});
