import { render } from 'vitest-browser-react';
import { describe, expect, test, vi } from 'vitest';
import type { ChangePasswordProps } from '../ProfilePage/ChangePasswordForm';
import { problem } from '../shared/fixtures';
import { ChangePasswordRequiredPage, type ChangePasswordRequiredPageProps } from './ChangePasswordRequiredPage';

const renderPage = (changePassword: Partial<ChangePasswordProps> = {}, props: Partial<ChangePasswordRequiredPageProps> = {}) =>
  render(<ChangePasswordRequiredPage changePassword={{ onSubmit: vi.fn(), ...changePassword }} onSignOut={vi.fn()} {...props} />);

describe('ChangePasswordRequiredPage', () => {
  test('explains why and greets the user', async () => {
    const screen = await renderPage({}, { displayName: 'Leo' });
    await expect.element(screen.getByRole('heading', { level: 1, name: 'Choose a new password' })).toBeInTheDocument();
    await expect.element(screen.getByText(/Hi Leo\. You signed in with a temporary password/)).toBeInTheDocument();
  });

  test('submits the temporary password as current_password', async () => {
    const onSubmit = vi.fn();
    const screen = await renderPage({ onSubmit });
    await screen.getByLabelText('Temporary password').fill('temporary pass');
    await screen.getByLabelText('New password', { exact: true }).fill('my own secret pass');
    await screen.getByLabelText('Confirm new password').fill('my own secret pass');
    await screen.getByRole('button', { name: 'Change password' }).click();
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ current_password: 'temporary pass', new_password: 'my own secret pass' });
  });

  test('asks for the temporary password when it is missing', async () => {
    const screen = await renderPage();
    await screen.getByRole('button', { name: 'Change password' }).click();
    await expect.element(screen.getByText('Enter your temporary password.')).toBeInTheDocument();
  });

  test('shows WRONG_PASSWORD on the temporary-password field', async () => {
    const screen = await renderPage({ error: problem(400, 'WRONG_PASSWORD') });
    await expect.element(screen.getByLabelText('Temporary password')).toHaveAttribute('aria-invalid', 'true');
    await expect.element(screen.getByText('That isn’t your temporary password.')).toBeInTheDocument();
  });

  test('on success confirms and offers Continue', async () => {
    const screen = await renderPage({ success: true }, { continueHref: '/' });
    await expect.element(screen.getByRole('alert')).toMatchTextContent('Your new password is set.');
    await expect.element(screen.getByRole('link', { name: 'Continue' })).toHaveAttribute('href', '/');
  });

  test('has no Continue before success', async () => {
    const screen = await renderPage({}, { continueHref: '/' });
    await expect.element(screen.getByRole('link', { name: 'Continue' })).not.toBeInTheDocument();
  });

  test('can sign out instead', async () => {
    const onSignOut = vi.fn();
    const screen = await renderPage({}, { onSignOut });
    await screen.getByRole('button', { name: 'Sign out' }).click();
    expect(onSignOut).toHaveBeenCalledTimes(1);
  });

  test('disables sign-out while it is in flight', async () => {
    const screen = await renderPage({}, { signingOut: true });
    await expect.element(screen.getByRole('button', { name: 'Signing out…' })).toBeDisabled();
  });
});
