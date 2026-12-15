import { render } from 'vitest-browser-react';
import { describe, expect, test, vi } from 'vitest';
import type { Role } from '../apiTypes';
import { problem, sampleUser } from '../shared/fixtures';
import { ProfilePage } from './ProfilePage';

describe('ProfilePage', () => {
  test('shows the user’s name, username and join date', async () => {
    const screen = await render(<ProfilePage user={sampleUser} changePassword={{ onSubmit: vi.fn() }} />);
    await expect.element(screen.getByRole('heading', { level: 1, name: 'My profile' })).toBeInTheDocument();
    await expect.element(screen.getByText('Sofía')).toBeInTheDocument();
    await expect.element(screen.getByText('sofia', { exact: true })).toBeInTheDocument();
    await expect.element(screen.getByText('December 10, 2026')).toBeInTheDocument();
  });

  test.each<[Role, string]>([
    ['ADMIN', 'Admin'],
    ['ADULT', 'Adult'],
    ['CHILD', 'Child'],
    ['GUEST', 'Guest']
  ])('shows the %s role as “%s”', async (role, label) => {
    const screen = await render(<ProfilePage user={{ ...sampleUser, role }} changePassword={{ onSubmit: vi.fn() }} />);
    await expect.element(screen.getByText(label, { exact: true })).toBeInTheDocument();
  });

  test('has an account section and a change-password section', async () => {
    const screen = await render(<ProfilePage user={sampleUser} changePassword={{ onSubmit: vi.fn() }} />);
    await expect.element(screen.getByRole('region', { name: 'Account' })).toBeInTheDocument();
    await expect.element(screen.getByRole('region', { name: 'Change password' })).toBeInTheDocument();
  });

  test('passes the change-password props to the form', async () => {
    const onSubmit = vi.fn();
    const screen = await render(<ProfilePage user={sampleUser} changePassword={{ onSubmit, error: problem(400, 'WRONG_PASSWORD') }} />);
    await expect.element(screen.getByText('That isn’t your current password.')).toBeInTheDocument();
    await screen.getByLabelText('Current password').fill('old password');
    await screen.getByLabelText('New password', { exact: true }).fill('correct horse battery');
    await screen.getByLabelText('Confirm new password').fill('correct horse battery');
    await screen.getByRole('button', { name: 'Change password' }).click();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
