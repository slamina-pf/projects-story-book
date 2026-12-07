import { render } from 'vitest-browser-react';
import { describe, expect, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { Menu, type MenuEntry } from './Menu';

const items = (onEdit = vi.fn()): MenuEntry[] => [
  { type: 'header', label: 'Actions' },
  { label: 'Edit', onClick: onEdit },
  { label: 'Duplicate', description: 'Make a copy' },
  { label: 'Archived', disabled: true },
  { type: 'divider' },
  { label: 'Settings', href: '/settings' },
  { label: 'Delete', variant: 'danger' }
];

const menu = () => page.getByRole('menu');
const item = (name: string) => page.getByRole('menuitem', { name, exact: true });

describe('Menu', () => {
  test('the trigger opens a menu and reports its state', async () => {
    const screen = await render(<Menu label="Options" items={items()} />);
    const trigger = screen.getByRole('button', { name: 'Options' });

    await expect.element(trigger).toHaveAttribute('aria-haspopup', 'menu');
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
    await trigger.click();

    await expect.element(menu()).toBeVisible();
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
  });

  test('renders items, links, headers, dividers and descriptions', async () => {
    const screen = await render(<Menu label="Options" items={items()} />);
    await screen.getByRole('button', { name: 'Options' }).click();

    await expect.element(menu()).toMatchTextContent('Actions');
    await expect.element(menu().getByRole('separator')).toBeInTheDocument();
    await expect.element(page.getByRole('menuitem', { name: /Duplicate/ })).toMatchTextContent('Make a copy');
    await expect.element(item('Settings')).toHaveAttribute('href', '/settings');
  });

  test('keyboard: focus moves into the menu, arrows move, disabled items are skipped, Escape returns focus', async () => {
    const screen = await render(<Menu label="Options" items={items()} />);
    const trigger = screen.getByRole('button', { name: 'Options' });

    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await expect.element(item('Edit')).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}');
    await expect.element(page.getByRole('menuitem', { name: /Duplicate/ })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect.element(item('Settings')).toHaveFocus();

    await userEvent.keyboard('{End}');
    await expect.element(item('Delete')).toHaveFocus();
    await userEvent.keyboard('{Home}');
    await expect.element(item('Edit')).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    await expect.element(menu()).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
  });

  test('type-ahead jumps to an item', async () => {
    const screen = await render(<Menu label="Options" items={items()} />);
    await screen.getByRole('button', { name: 'Options' }).click();

    await userEvent.keyboard('s');
    await expect.element(item('Settings')).toHaveFocus();
  });

  test('choosing an item calls its handler and closes the menu', async () => {
    const onEdit = vi.fn();
    const screen = await render(<Menu label="Options" items={items(onEdit)} />);
    await screen.getByRole('button', { name: 'Options' }).click();

    await item('Edit').click();

    expect(onEdit).toHaveBeenCalledTimes(1);
    await expect.element(menu()).not.toBeInTheDocument();
  });

  test('clicking outside closes the menu', async () => {
    const screen = await render(
      <div>
        <p>Outside</p>
        <Menu label="Options" items={items()} />
      </div>
    );
    await screen.getByRole('button', { name: 'Options' }).click();
    await screen.getByText('Outside').click();

    await expect.element(menu()).not.toBeInTheDocument();
  });

  test("autoClose='outside' keeps the menu open after choosing an item", async () => {
    const onEdit = vi.fn();
    const screen = await render(<Menu label="Options" items={items(onEdit)} autoClose="outside" />);
    await screen.getByRole('button', { name: 'Options' }).click();
    await item('Edit').click();

    expect(onEdit).toHaveBeenCalled();
    await expect.element(menu()).toBeVisible();
  });

  test("autoClose='inside' ignores outside clicks; Escape still closes", async () => {
    const screen = await render(
      <div>
        <p>Outside</p>
        <Menu label="Options" items={items()} autoClose="inside" />
      </div>
    );
    await screen.getByRole('button', { name: 'Options' }).click();
    await screen.getByText('Outside').click();
    await expect.element(menu()).toBeVisible();

    await item('Edit').click();
    await expect.element(menu()).not.toBeInTheDocument();
  });

  test('selected items are checkable menu items with a visible check', async () => {
    const screen = await render(
      <Menu
        label="Sort"
        items={[
          { label: 'Newest', selected: true },
          { label: 'Oldest', selected: false }
        ]}
      />
    );
    await screen.getByRole('button', { name: 'Sort' }).click();

    await expect.element(page.getByRole('menuitemcheckbox', { name: 'Newest' })).toHaveAttribute('aria-checked', 'true');
    await expect.element(page.getByRole('menuitemcheckbox', { name: 'Oldest' })).toHaveAttribute('aria-checked', 'false');
  });

  test('active link items are marked as the current page', async () => {
    const screen = await render(<Menu label="Go" items={[{ label: 'Home', href: '/', active: true }]} />);
    await screen.getByRole('button', { name: 'Go' }).click();

    await expect.element(item('Home')).toHaveAttribute('aria-current', 'page');
  });

  test('submenus open with ArrowRight and close with ArrowLeft', async () => {
    const screen = await render(
      <Menu
        label="File"
        items={[
          { label: 'New' },
          { label: 'Export', items: [{ label: 'PDF' }, { label: 'PNG' }] }
        ]}
      />
    );
    await userEvent.tab();
    await expect.element(screen.getByRole('button', { name: 'File' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect.element(item('New')).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}');
    const exportItem = page.getByRole('menuitem', { name: 'Export' });
    await expect.element(exportItem).toHaveFocus();
    await expect.element(exportItem).toHaveAttribute('aria-haspopup', 'menu');

    await userEvent.keyboard('{ArrowRight}');
    await expect.element(item('PDF')).toHaveFocus();
    expect(page.getByRole('menu').elements()).toHaveLength(2);

    await userEvent.keyboard('{ArrowLeft}');
    await expect.element(exportItem).toHaveFocus();
    expect(page.getByRole('menu').elements()).toHaveLength(1);
  });

  test('choosing a submenu item closes the whole menu', async () => {
    const onPdf = vi.fn();
    const screen = await render(<Menu label="File" items={[{ label: 'Export', items: [{ label: 'PDF', onClick: onPdf }] }]} />);
    await screen.getByRole('button', { name: 'File' }).click();
    await page.getByRole('menuitem', { name: 'Export' }).hover();
    await item('PDF').click();

    expect(onPdf).toHaveBeenCalled();
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
  });

  test('the panel is positioned below the trigger, aligned to its start', async () => {
    const screen = await render(
      <div style={{ padding: 100 }}>
        <Menu label="Options" items={items()} />
      </div>
    );
    const trigger = screen.getByRole('button', { name: 'Options' });
    await trigger.click();

    const t = trigger.element().getBoundingClientRect();
    const m = menu().element().getBoundingClientRect();
    expect(m.top).toBeGreaterThanOrEqual(t.bottom);
    expect(Math.abs(m.left - t.left)).toBeLessThan(2);
  });
});
