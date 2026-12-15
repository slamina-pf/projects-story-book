import { render } from 'vitest-browser-react';
import { describe, expect, test, vi } from 'vitest';
import type { Role } from '../apiTypes';
import { problem, sampleUser } from '../shared/fixtures';
import type { ChangePasswordProps } from './ChangePasswordForm';
import { ProfilePage } from './ProfilePage';

type Screen = Awaited<ReturnType<typeof render>>;

const renderPage = (changePassword: Partial<ChangePasswordProps> = {}) =>
  render(<ProfilePage user={sampleUser} changePassword={{ onSubmit: vi.fn(), ...changePassword }} />);

const fillPasswords = async (screen: Screen, current: string, next: string, confirm = next) => {
  await screen.getByLabelText('Current password').fill(current);
  await screen.getByLabelText('New password', { exact: true }).fill(next);
  await screen.getByLabelText('Confirm new password').fill(confirm);
};

describe('ProfilePage', () => {
  test('shows the user’s name, username and join date', async () => {
    const screen = await renderPage();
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
    const screen = await renderPage();
    await expect.element(screen.getByRole('region', { name: 'Account' })).toBeInTheDocument();
    await expect.element(screen.getByRole('region', { name: 'Change password' })).toBeInTheDocument();
  });

  test('renders the three password fields, a strength meter and the button', async () => {
    const screen = await renderPage();
    await expect.element(screen.getByLabelText('Current password')).toHaveAttribute('autocomplete', 'current-password');
    await expect.element(screen.getByLabelText('New password', { exact: true })).toHaveAttribute('autocomplete', 'new-password');
    await expect.element(screen.getByLabelText('Confirm new password')).toBeInTheDocument();
    await expect.element(screen.getByRole('meter')).toBeInTheDocument();
    await expect.element(screen.getByRole('button', { name: 'Change password' })).toBeEnabled();
  });

  test('submits the change-password body once (without the confirmation)', async () => {
    const onSubmit = vi.fn();
    const screen = await renderPage({ onSubmit });
    await fillPasswords(screen, 'old password', 'correct horse battery');
    await screen.getByRole('button', { name: 'Change password' }).click();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({ current_password: 'old password', new_password: 'correct horse battery' });
  });

  test.each([
    ['', 'correct horse battery', 'correct horse battery', 'Enter your current password.'],
    ['old password', 'short', 'short', 'Use at least 8 characters.'],
    ['old password', '          ', '          ', 'The password can’t be only spaces.'],
    ['old password', 'correct horse battery', 'correct horse', 'The passwords don’t match.']
  ])('does not submit (current %j, new %j, confirm %j): %s', async (current, next, confirm, message) => {
    const onSubmit = vi.fn();
    const screen = await renderPage({ onSubmit });
    await fillPasswords(screen, current, next, confirm);
    await screen.getByRole('button', { name: 'Change password' }).click();
    await expect.element(screen.getByText(message)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('shows WRONG_PASSWORD on the current-password field', async () => {
    const screen = await renderPage({ error: problem(400, 'WRONG_PASSWORD') });
    await expect.element(screen.getByLabelText('Current password')).toHaveAttribute('aria-invalid', 'true');
    await expect.element(screen.getByText('That isn’t your current password.')).toBeInTheDocument();
    await expect.element(screen.getByRole('alert')).not.toBeInTheDocument();
  });

  test('shows 429 in an alert with the wait time', async () => {
    const screen = await renderPage({ error: problem(429, 'TOO_MANY_REQUESTS', { retryAfterSeconds: 60 }) });
    await expect.element(screen.getByRole('alert')).toMatchTextContent('Too many attempts. Try again in 1 minute.');
  });

  test('disables the button while submitting', async () => {
    const screen = await renderPage({ submitting: true });
    await expect.element(screen.getByRole('button', { name: 'Changing password…' })).toBeDisabled();
  });

  test('shows a confirmation instead of the form on success', async () => {
    const screen = await renderPage({ success: true });
    await expect.element(screen.getByRole('alert')).toMatchTextContent('Password changed');
    await expect.element(screen.getByLabelText('Current password')).not.toBeInTheDocument();
  });
});
