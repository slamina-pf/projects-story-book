import { render } from 'vitest-browser-react';
import { describe, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Breadcrumb } from './Breadcrumb';

/** The palette focus color (blue-600), resolved to the browser's computed form. */
const focusColor = () => {
  const probe = document.createElement('span');
  probe.style.color = 'var(--color-blue-600)';
  document.body.appendChild(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
};

const expectFocusRing = async (el: Element) => {
  const style = getComputedStyle(el);
  expect(style.outlineStyle).not.toBe('none');
  expect(parseFloat(style.outlineWidth)).toBeGreaterThan(0);
  // poll: `transition-colors` animates the outline color into place
  await expect.poll(() => getComputedStyle(el).outlineColor).toBe(focusColor());
};

const items = [
  { label: 'Home', href: '/' },
  { label: 'Products', href: '/products' },
  { label: 'Shoes', href: '/products/shoes' }
];

describe('Breadcrumb', () => {
  test('renders a labelled navigation landmark with an ordered list of crumbs', async () => {
    const screen = await render(<Breadcrumb items={items} />);

    await expect.element(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeVisible();
    await expect.element(screen.getByRole('list')).toBeVisible();
    expect(screen.getByRole('listitem').elements()).toHaveLength(3);
  });

  test('renders every crumb except the last as a link to its href', async () => {
    const screen = await render(<Breadcrumb items={items} />);

    await expect.element(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    await expect
      .element(screen.getByRole('link', { name: 'Products' }))
      .toHaveAttribute('href', '/products');
  });

  test('renders the last crumb as plain text marked as the current page, even if it has an href', async () => {
    const screen = await render(<Breadcrumb items={items} />);

    await expect.element(screen.getByRole('link', { name: 'Shoes' })).not.toBeInTheDocument();
    await expect
      .element(screen.getByText('Shoes', { exact: true }))
      .toHaveAttribute('aria-current', 'page');
  });

  test('renders a middle crumb without href as plain text', async () => {
    const screen = await render(
      <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Archive' }, { label: 'Item' }]} />
    );

    await expect.element(screen.getByRole('link', { name: 'Archive' })).not.toBeInTheDocument();
    await expect.element(screen.getByText('Archive', { exact: true })).toBeVisible();
    await expect
      .element(screen.getByText('Archive', { exact: true }))
      .not.toHaveAttribute('aria-current');
  });

  test('shows a visible focus ring in the palette focus color when a link is focused with the keyboard', async () => {
    const screen = await render(<Breadcrumb items={items} />);
    const home = screen.getByRole('link', { name: 'Home' });

    await userEvent.tab();
    await expect.element(home).toHaveFocus();

    await expectFocusRing(home.element());
  });

  test('dividers are a chevron by default, can be custom, and are hidden from screen readers', async () => {
    let screen = await render(<Breadcrumb items={items} />);
    const divider = screen.container.querySelector('[aria-hidden=true]')!;
    expect(divider.querySelector('svg')).not.toBeNull();
    await screen.unmount();

    screen = await render(<Breadcrumb items={items} divider="/" />);
    expect([...screen.container.querySelectorAll('[aria-hidden=true]')].map((d) => d.textContent)).toEqual(['/', '/']);
  });

  test('links are comfortable targets (min-height 2.25rem)', async () => {
    const screen = await render(<Breadcrumb items={items} />);
    expect(getComputedStyle(screen.getByRole('link', { name: 'Home' }).element()).minHeight).toBe('36px');
  });
});
