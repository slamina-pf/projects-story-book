import type { ReactNode } from 'react';
import { render } from 'vitest-browser-react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { ThemeProvider } from '../../../theme/ThemeProvider';
import { sampleAdmin, sampleAdultMe, sampleAvatarUrl, sampleMe, sampleUser } from '../shared/fixtures';
import { AppShell, type AppShellProps } from './AppShell';

const shell = (props: Partial<AppShellProps> = {}) => (
  <ThemeProvider>
    <AppShell user={sampleUser} onSignOut={vi.fn()} {...props}>
      <main>Page body</main>
    </AppShell>
  </ThemeProvider>
);
const renderShell = (props: Partial<AppShellProps> = {}) => render(shell(props));

describe('AppShell', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  test('links to the profile, devices and members pages at their default paths', async () => {
    const screen = await renderShell();
    const nav = screen.getByRole('navigation', { name: 'Main' });
    await expect.element(nav.getByRole('link', { name: 'Profile' })).toHaveAttribute('href', '/profile');
    await expect.element(nav.getByRole('link', { name: 'Devices' })).toHaveAttribute('href', '/devices');
    await expect.element(nav.getByRole('link', { name: 'Members' })).toHaveAttribute('href', '/members');
  });

  test('hides “Add member” from non-ADMINs', async () => {
    const screen = await renderShell();
    await expect.element(screen.getByRole('link', { name: 'Profile' })).toBeInTheDocument();
    await expect.element(screen.getByRole('link', { name: 'Add member' })).not.toBeInTheDocument();
  });

  test('shows “Add member” to ADMINs', async () => {
    const screen = await renderShell({ user: sampleAdmin });
    await expect.element(screen.getByRole('link', { name: 'Add member' })).toHaveAttribute('href', '/members/new');
  });

  test('shows admin pages from the user’s permissions', async () => {
    const screen = await renderShell({ user: sampleMe, current: 'audit' });
    await expect.element(screen.getByRole('link', { name: 'Add member' })).toHaveAttribute('href', '/members/new');
    await expect.element(screen.getByRole('link', { name: 'Security log' })).toHaveAttribute('href', '/audit');
    await expect.element(screen.getByRole('link', { name: 'Security log' })).toHaveAttribute('aria-current', 'page');
  });

  test('links to Shopping for who has shopping.read', async () => {
    const screen = await renderShell({ user: sampleAdultMe, current: 'shopping' });
    await expect.element(screen.getByRole('link', { name: 'Shopping' })).toHaveAttribute('href', '/shopping');
    await expect.element(screen.getByRole('link', { name: 'Shopping' })).toHaveAttribute('aria-current', 'page');
    await screen.rerender(shell({ user: { ...sampleAdultMe, permissions: [] } }));
    await expect.element(screen.getByRole('link', { name: 'Shopping' })).not.toBeInTheDocument();
  });

  test('permissions win over the role', async () => {
    const screen = await renderShell({ user: { ...sampleAdultMe, role: 'ADMIN' } });
    await expect.element(screen.getByRole('link', { name: 'Profile' })).toBeInTheDocument();
    await expect.element(screen.getByRole('link', { name: 'Add member' })).not.toBeInTheDocument();
    await expect.element(screen.getByRole('link', { name: 'Security log' })).not.toBeInTheDocument();
  });

  test('shows the user’s picture when there is one', async () => {
    const screen = await renderShell({ user: { ...sampleUser, avatar_file_id: 'f1' }, avatarUrl: sampleAvatarUrl });
    const img = screen.container.querySelector('img');
    expect(img?.getAttribute('src')).toBe(sampleAvatarUrl('f1'));
  });

  test('marks the current page', async () => {
    const screen = await renderShell({ current: 'devices' });
    await expect.element(screen.getByRole('link', { name: 'Devices' })).toHaveAttribute('aria-current', 'page');
    await expect.element(screen.getByRole('link', { name: 'Profile' })).not.toHaveAttribute('aria-current');
  });

  test('uses custom paths from hrefs', async () => {
    const screen = await renderShell({ hrefs: { devices: '/account/devices', home: '/home' } });
    await expect.element(screen.getByRole('link', { name: 'Devices' })).toHaveAttribute('href', '/account/devices');
    await expect.element(screen.getByRole('link', { name: 'Homelab' })).toHaveAttribute('href', '/home');
  });

  test('shows who is signed in', async () => {
    const screen = await renderShell();
    await expect.element(screen.getByText('Sofía', { exact: true })).toBeInTheDocument();
    await expect.element(screen.getByText('@sofia')).toBeInTheDocument();
  });

  test('signs out once from the sign-out button', async () => {
    const onSignOut = vi.fn();
    const screen = await renderShell({ onSignOut });
    await screen.getByRole('button', { name: 'Sign out' }).click();
    expect(onSignOut).toHaveBeenCalledTimes(1);
  });

  test('disables sign-out while it is in flight', async () => {
    const screen = await renderShell({ signingOut: true });
    await expect.element(screen.getByRole('button', { name: 'Signing out…' })).toBeDisabled();
  });

  test('has the theme switch', async () => {
    const screen = await renderShell();
    await screen.getByRole('switch', { name: 'Toggle dark mode' }).click();
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  test('renders links with linkAs and shows the page', async () => {
    const RouterLink = ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
      <a href={href} data-router="yes" {...rest}>
        {children}
      </a>
    );
    const screen = await renderShell({ linkAs: RouterLink });
    await expect.element(screen.getByRole('link', { name: 'Profile' })).toHaveAttribute('data-router', 'yes');
    await expect.element(screen.getByRole('main')).toHaveTextContent('Page body');
  });
});
