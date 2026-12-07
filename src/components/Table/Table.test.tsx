import type { ReactNode } from 'react';
import { render } from 'vitest-browser-react';
import { afterAll, describe, expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { Table } from './Table';

const rows = (
  <>
    <thead>
      <tr>
        <th scope="col">Product</th>
        <th scope="col">Price</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td data-cell="Product">Notebook</td>
        <td data-cell="Price">$4.50</td>
      </tr>
      <tr>
        <td data-cell="Product">Lamp</td>
        <td data-cell="Price">$32.00</td>
      </tr>
      <tr>
        <td data-cell="Product">Mug</td>
        <td data-cell="Price">$9.90</td>
      </tr>
    </tbody>
  </>
);

/** Resolves a CSS color to the browser's computed form, for comparisons. */
const css = (color: string) => {
  const probe = document.createElement('span');
  probe.style.color = color;
  document.body.appendChild(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
};

/** The tint painted over a cell (Bootstrap's accent layer is an inset box-shadow). */
const tint = (cell: Element) => getComputedStyle(cell).boxShadow;

const renderTable = (ui: ReactNode) => render(<div style={{ width: 600 }}>{ui}</div>);
const cellsOfRow = (root: Element, row: number) => [...root.querySelectorAll(`tbody tr:nth-child(${row}) > *`)];

afterAll(() => page.viewport(1280, 800));

describe('Table', () => {
  test('renders an accessible table with column headers and a caption', async () => {
    const screen = await renderTable(<Table caption="Products in stock">{rows}</Table>);

    await expect.element(screen.getByRole('table', { name: 'Products in stock' })).toBeVisible();
    expect(screen.getByRole('columnheader').elements()).toHaveLength(2);
    expect(screen.getByRole('row').elements()).toHaveLength(4);
  });

  test('the caption sits at the bottom by default and can move to the top', async () => {
    let screen = await renderTable(<Table caption="Caption">{rows}</Table>);
    expect(getComputedStyle(screen.container.querySelector('caption')!).captionSide).toBe('bottom');

    screen = await renderTable(
      <Table caption="Caption" captionPosition="top">
        {rows}
      </Table>
    );
    expect(getComputedStyle(screen.container.querySelector('caption')!).captionSide).toBe('top');
  });

  test('cells have Bootstrap padding (0.5rem), and small halves it', async () => {
    let screen = await renderTable(<Table>{rows}</Table>);
    expect(getComputedStyle(screen.container.querySelector('td')!).padding).toBe('8px');

    screen = await renderTable(<Table size="small">{rows}</Table>);
    expect(getComputedStyle(screen.container.querySelector('td')!).padding).toBe('4px');
  });

  test('rows are separated by a bottom border in the border color', async () => {
    const screen = await renderTable(<Table>{rows}</Table>);
    const td = getComputedStyle(screen.container.querySelector('td')!);

    expect(td.borderBottomWidth).toBe('1px');
    expect(td.borderBottomColor).toBe(css('var(--color-border)'));
  });

  test('striped tints odd body rows only', async () => {
    const screen = await renderTable(<Table striped>{rows}</Table>);

    expect(tint(cellsOfRow(screen.container, 1)[0])).not.toBe(tint(cellsOfRow(screen.container, 2)[0]));
    expect(tint(cellsOfRow(screen.container, 1)[0])).toBe(tint(cellsOfRow(screen.container, 3)[0]));
  });

  test('striped columns tint even columns', async () => {
    const screen = await renderTable(<Table stripedColumns>{rows}</Table>);
    const [first, second] = cellsOfRow(screen.container, 1);

    expect(tint(first)).not.toBe(tint(second));
  });

  test('hover tints the hovered body row', async () => {
    const screen = await renderTable(<Table hover>{rows}</Table>);
    const cell = cellsOfRow(screen.container, 2)[0];
    const before = tint(cell);

    await userEvent.hover(cell);
    await expect.poll(() => tint(cell)).not.toBe(before);
  });

  test('data-active highlights a row or a single cell', async () => {
    const screen = await renderTable(
      <Table>
        <tbody>
          <tr data-active="">
            <td>Active row</td>
            <td>Active row</td>
          </tr>
          <tr>
            <td>Plain</td>
            <td data-active="">Active cell</td>
          </tr>
        </tbody>
      </Table>
    );
    const [activeRowCell] = cellsOfRow(screen.container, 1);
    const [plain, activeCell] = cellsOfRow(screen.container, 2);

    expect(tint(activeRowCell)).not.toBe(tint(plain));
    expect(tint(activeCell)).toBe(tint(activeRowCell));
  });

  test('a variant colors the cells with the theme colors', async () => {
    const screen = await renderTable(<Table variant="danger">{rows}</Table>);
    const td = getComputedStyle(screen.container.querySelector('td')!);

    expect(td.backgroundColor).toBe(css('var(--color-danger-bg-subtle)'));
    expect(td.color).toBe(css('var(--color-danger-fg-emphasis)'));
    expect(td.borderBottomColor).toBe(css('var(--color-danger-border)'));
  });

  test('data-variant colors a single row or cell', async () => {
    const screen = await renderTable(
      <Table>
        <tbody>
          <tr data-variant="success">
            <td>Row</td>
            <td>Row</td>
          </tr>
          <tr>
            <td>Plain</td>
            <td data-variant="warning">Cell</td>
          </tr>
        </tbody>
      </Table>
    );
    const [rowCell] = cellsOfRow(screen.container, 1);
    const [plain, cell] = cellsOfRow(screen.container, 2);

    expect(getComputedStyle(rowCell).backgroundColor).toBe(css('var(--color-success-bg-subtle)'));
    expect(getComputedStyle(cell).backgroundColor).toBe(css('var(--color-warning-bg-subtle)'));
    expect(getComputedStyle(plain).backgroundColor).toBe(css('var(--color-background)'));
  });

  test('bordered adds borders on every side: rows above and below, cells left and right', async () => {
    const screen = await renderTable(<Table bordered>{rows}</Table>);
    const tr = getComputedStyle(screen.container.querySelector('tbody tr')!);
    const td = getComputedStyle(screen.container.querySelector('td')!);

    expect([tr.borderTopWidth, tr.borderBottomWidth]).toEqual(['1px', '1px']);
    expect([td.borderLeftWidth, td.borderRightWidth]).toEqual(['1px', '1px']);
  });

  test('borderless removes all borders, including group dividers', async () => {
    const screen = await renderTable(
      <Table borderless>
        <thead>
          <tr>
            <th>H</th>
          </tr>
        </thead>
        <tbody data-divider="">
          <tr>
            <td>A</td>
          </tr>
        </tbody>
      </Table>
    );

    expect(getComputedStyle(screen.container.querySelector('td')!).borderBottomWidth).toBe('0px');
    expect(getComputedStyle(screen.container.querySelector('tbody')!).borderTopWidth).toBe('0px');
  });

  test('data-divider adds a 2px separator in the text color above a group', async () => {
    const screen = await renderTable(
      <Table>
        <thead>
          <tr>
            <th>H</th>
          </tr>
        </thead>
        <tbody data-divider="">
          <tr>
            <td>A</td>
          </tr>
        </tbody>
      </Table>
    );
    const tbody = getComputedStyle(screen.container.querySelector('tbody')!);

    expect(tbody.borderTopWidth).toBe('2px');
    expect(tbody.borderTopColor).toBe(css('var(--color-foreground)'));
  });

  test.each(['top', 'middle', 'bottom'] as const)('align=%s sets the vertical alignment of body cells', async (align) => {
    const screen = await renderTable(<Table align={align}>{rows}</Table>);

    expect(getComputedStyle(screen.container.querySelector('tbody td')!).verticalAlign).toBe(align);
    expect(getComputedStyle(screen.container.querySelector('thead th')!).verticalAlign).toBe('bottom');
  });

  test('card wraps the table in a rounded, clipping frame without a doubled last border', async () => {
    const screen = await renderTable(<Table card>{rows}</Table>);
    const card = screen.container.querySelector('[data-table-card]')!;

    expect(getComputedStyle(card).overflow).toBe('hidden');
    expect(getComputedStyle(card).borderTopLeftRadius).toBe('12px');
    expect(getComputedStyle(screen.container.querySelector('tbody tr:last-child td')!).borderBottomWidth).toBe('0px');
  });

  test('responsive scrolls horizontally instead of overflowing', async () => {
    const screen = await render(
      <div style={{ width: 200 }}>
        <Table responsive>
          <tbody>
            <tr>
              <td style={{ minWidth: 500 }}>A very wide cell</td>
            </tr>
          </tbody>
        </Table>
      </div>
    );
    const wrapper = screen.container.querySelector('[data-table-wrapper]')!;

    expect(getComputedStyle(wrapper).overflowX).toBe('auto');
    expect(wrapper.scrollWidth).toBeGreaterThan(wrapper.clientWidth);
  });

  test('responsive="md" only scrolls below the md breakpoint', async () => {
    const ui = (
      <Table responsive="md">
        <tbody>
          <tr>
            <td>A</td>
          </tr>
        </tbody>
      </Table>
    );

    await page.viewport(700, 800);
    let screen = await render(ui);
    await expect.poll(() => getComputedStyle(screen.container.querySelector('[data-table-wrapper]')!).overflowX).toBe('auto');

    await page.viewport(900, 800);
    screen = await render(ui);
    await expect.poll(() => getComputedStyle(screen.container.querySelector('[data-table-wrapper]')!).overflowX).toBe('visible');
  });

  test('stacked="md" stacks rows with labels in a container narrower than 768px', async () => {
    const screen = await render(
      <div style={{ width: 500 }}>
        <Table stacked="md">{rows}</Table>
      </div>
    );
    const thead = screen.container.querySelector('thead')!;
    const priceCell = screen.container.querySelector('tbody tr td:nth-child(2)')!;
    const firstCell = screen.container.querySelector('tbody tr td:first-child')!;

    expect(getComputedStyle(priceCell).display).toBe('block');
    expect(getComputedStyle(priceCell, '::before').content).toBe('"Price"');
    expect(getComputedStyle(firstCell, '::before').content).toBe('none');
    expect(getComputedStyle(firstCell).fontWeight).toBe('700');
    // The header row is visually hidden but still there for screen readers
    expect(getComputedStyle(thead).position).toBe('absolute');
    expect(screen.getByRole('columnheader').elements()).toHaveLength(2);
  });

  test('stacked="md" keeps the normal table layout in a wide container', async () => {
    await page.viewport(1280, 800);
    const screen = await render(
      <div style={{ width: 900 }}>
        <Table stacked="md">{rows}</Table>
      </div>
    );

    expect(getComputedStyle(screen.container.querySelector('tbody td')!).display).toBe('table-cell');
    expect(getComputedStyle(screen.container.querySelector('thead')!).position).toBe('static');
  });

  test('stacked={true} always stacks', async () => {
    const screen = await render(
      <div style={{ width: 1000 }}>
        <Table stacked>{rows}</Table>
      </div>
    );

    expect(getComputedStyle(screen.container.querySelector('tbody td')!).display).toBe('block');
  });

  test('nested tables do not inherit the parent table\'s stripes', async () => {
    const screen = await renderTable(
      <Table striped>
        <tbody>
          <tr>
            <td>
              <Table>
                <tbody>
                  <tr>
                    <td>Nested</td>
                  </tr>
                </tbody>
              </Table>
            </td>
          </tr>
        </tbody>
      </Table>
    );
    const outer = screen.container.querySelector('table > tbody > tr > td')!;
    const nested = outer.querySelector('table td')!;

    expect(tint(nested)).not.toBe(tint(outer));
  });

  test('a responsive table is a keyboard-focusable region named after its caption, so it can be scrolled with the keyboard', async () => {
    const screen = await render(
      <div style={{ width: 200 }}>
        <Table responsive caption="Quarterly results">
          <tbody>
            <tr>
              <td style={{ minWidth: 500 }}>Wide</td>
            </tr>
          </tbody>
        </Table>
      </div>
    );
    const region = screen.getByRole('region', { name: 'Quarterly results' });

    await userEvent.tab();
    await expect.element(region).toHaveFocus();
    expect(getComputedStyle(region.element()).outlineStyle).toBe('solid');
  });

  test('stacked-only tables are not made focusable (they do not scroll)', async () => {
    const screen = await render(<Table stacked>{rows}</Table>);

    expect(screen.container.querySelector('[data-table-wrapper]')!.hasAttribute('tabindex')).toBe(false);
  });
});
