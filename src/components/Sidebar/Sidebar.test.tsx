import type { ReactNode } from 'react';
import { render } from 'vitest-browser-react';
import { describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Sidebar } from './Sidebar';

const icon = <svg aria-hidden="true" viewBox="0 0 24 24" />;
const items = [
  { label: 'Home', href: '/home', icon, current: true },
  { label: 'Settings', href: '/settings', icon }
];

describe('Sidebar', () => {
  test('renders a named navigation landmark with a link per item', async () => {
    const screen = await render(<Sidebar items={items} label="Main">content</Sidebar>);
    const nav = screen.getByRole('navigation', { name: 'Main' });
    await expect.element(nav).toBeInTheDocument();
    await expect.element(nav.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/home');
    await expect.element(nav.getByRole('link', { name: 'Settings' })).toHaveAttribute('href', '/settings');
  });

  test('marks only the current item with aria-current="page"', async () => {
    const screen = await render(<Sidebar items={items}>content</Sidebar>);
    await expect.element(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    await expect.element(screen.getByRole('link', { name: 'Settings' })).not.toHaveAttribute('aria-current');
  });

  test('gives every item a tooltip with its label', async () => {
    const screen = await render(<Sidebar items={items}>content</Sidebar>);
    await expect.element(screen.getByRole('link', { name: 'Settings' })).toHaveAttribute('title', 'Settings');
  });

  test('renders the page content', async () => {
    const screen = await render(<Sidebar items={items}><p>Page body</p></Sidebar>);
    await expect.element(screen.getByText('Page body')).toBeInTheDocument();
  });

  test('renders the brand as a link when given', async () => {
    const screen = await render(<Sidebar items={items} brand={{ label: 'Acme', href: '/', icon }}>content</Sidebar>);
    await expect.element(screen.getByRole('link', { name: 'Acme' })).toHaveAttribute('href', '/');
  });

  test('has no brand link without brand', async () => {
    const screen = await render(<Sidebar items={items}>content</Sidebar>);
    await expect.element(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument();
    await expect.element(screen.getByRole('link', { name: 'Acme' })).not.toBeInTheDocument();
  });

  test('renders the footer when given', async () => {
    const screen = await render(<Sidebar items={items} footer={<button type="button">Sign out</button>}>content</Sidebar>);
    await expect.element(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument();
  });

  test('renders links with linkAs, e.g. a router link', async () => {
    const RouterLink = vi.fn(({ href, children, ...rest }: { href: string; children: ReactNode }) => (
      <a href={href} data-router="yes" {...rest}>
        {children}
      </a>
    ));
    const screen = await render(<Sidebar items={items} linkAs={RouterLink}>content</Sidebar>);
    await expect.element(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('data-router', 'yes');
    expect(RouterLink).toHaveBeenCalled();
  });

  test('reaches the links with Tab', async () => {
    const screen = await render(<Sidebar items={items}>content</Sidebar>);
    await userEvent.tab();
    await expect.element(screen.getByRole('link', { name: 'Home' })).toHaveFocus();
  });
});
