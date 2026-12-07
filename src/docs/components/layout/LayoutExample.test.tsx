import { render } from 'vitest-browser-react';
import { describe, expect, test } from 'vitest';
import { indentHtml } from './indentHtml';
import { LayoutExample } from './LayoutExample';

const html = `<div class="grid grid-cols-12 gap-6">
  <div class="col-span-4">col-span-4</div>
  <div class="col-span-8">col-span-8</div>
</div>`;

describe('LayoutExample', () => {
  test('renders the markup live and shows the same markup as code', async () => {
    const screen = await render(<LayoutExample html={html} />);

    const live = screen.getByTestId('layout-example-live').element();
    expect(live.querySelector('.grid.grid-cols-12')).not.toBeNull();
    expect(getComputedStyle(live.querySelector('.grid')!).display).toBe('grid');
    await expect.element(screen.getByText('<div class="grid grid-cols-12 gap-6">', { exact: false })).toBeVisible();
  });

  test('shows the Bootstrap equivalent when given', async () => {
    const screen = await render(<LayoutExample html={html} bootstrap={'<div class="row">…</div>'} />);

    await expect.element(screen.getByText('Bootstrap 6')).toBeVisible();
    await expect.element(screen.getByText('<div class="row">…</div>')).toBeVisible();
  });

  test('paints the innermost cells with the theme colors', async () => {
    const screen = await render(<LayoutExample html={html} />);
    const cell = screen.getByTestId('layout-example-live').element().querySelector('.col-span-4')!;
    const probe = document.createElement('span');
    probe.style.color = 'var(--color-primary-bg-subtle)';
    document.body.appendChild(probe);
    const expected = getComputedStyle(probe).color;
    probe.remove();

    expect(getComputedStyle(cell).backgroundColor).toBe(expected);
  });

  test('re-indents flat markup by nesting depth (MDX strips indentation)', () => {
    const flat = `<div class="grid">
<div class="col-span-12">
<div class="grid">
<div>a</div>
</div>
</div>
</div>`;
    expect(indentHtml(flat)).toBe(`<div class="grid">
  <div class="col-span-12">
    <div class="grid">
      <div>a</div>
    </div>
  </div>
</div>`);
  });

  test('plain examples are not painted as grid cells', async () => {
    const screen = await render(<LayoutExample plain html={'<p class="text-lg">Hello</p>'} />);
    const p = screen.getByTestId('layout-example-live').element().querySelector('p')!;

    expect(getComputedStyle(p).backgroundColor).toBe('rgba(0, 0, 0, 0)');
  });
});
