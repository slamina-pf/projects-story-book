import { render } from 'vitest-browser-react';
import { describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { problem } from '../shared/fixtures';
import { SignInPage } from './SignInPage';

describe('SignInPage', () => {
  test('renders a sign-in heading, both fields and the submit button', async () => {
    const screen = await render(<SignInPage onSubmit={vi.fn()} />);
    await expect.element(screen.getByRole('heading', { level: 1, name: 'Sign in' })).toBeInTheDocument();
    await expect.element(screen.getByRole('textbox', { name: 'Username' })).toBeInTheDocument();
    await expect.element(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
    await expect.element(screen.getByRole('button', { name: 'Sign in' })).toBeEnabled();
  });

  test('submits the credentials once', async () => {
    const onSubmit = vi.fn();
    const screen = await render(<SignInPage onSubmit={onSubmit} />);
    await screen.getByRole('textbox', { name: 'Username' }).fill('sofia');
    await screen.getByLabelText('Password').fill('correct horse battery');
    await screen.getByRole('button', { name: 'Sign in' }).click();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({ username: 'sofia', password: 'correct horse battery' });
  });

  test('submits with Enter from the password field', async () => {
    const onSubmit = vi.fn();
    const screen = await render(<SignInPage onSubmit={onSubmit} />);
    await screen.getByRole('textbox', { name: 'Username' }).fill('sofia');
    await screen.getByLabelText('Password').fill('secret pass');
    await userEvent.keyboard('{Enter}');
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  test('does not submit empty fields and marks them invalid', async () => {
    const onSubmit = vi.fn();
    const screen = await render(<SignInPage onSubmit={onSubmit} />);
    await screen.getByRole('button', { name: 'Sign in' }).click();
    expect(onSubmit).not.toHaveBeenCalled();
    await expect.element(screen.getByRole('textbox', { name: 'Username' })).toHaveAttribute('aria-invalid', 'true');
    await expect.element(screen.getByText('Enter your username.')).toBeInTheDocument();
    await expect.element(screen.getByText('Enter your password.')).toBeInTheDocument();
  });

  test('disables the button while submitting', async () => {
    const screen = await render(<SignInPage onSubmit={vi.fn()} submitting />);
    await expect.element(screen.getByRole('button', { name: 'Signing in…' })).toBeDisabled();
  });

  test('has no alert without an error', async () => {
    const screen = await render(<SignInPage onSubmit={vi.fn()} />);
    await expect.element(screen.getByRole('alert')).not.toBeInTheDocument();
  });

  test.each([
    [problem(401, 'INVALID_CREDENTIALS'), 'Wrong username or password.'],
    [problem(429, 'TOO_MANY_REQUESTS', { retryAfterSeconds: 840 }), 'Too many sign-in attempts. Try again in 14 minutes.'],
    [problem(429, 'TOO_MANY_REQUESTS'), 'Too many sign-in attempts. Try again later.'],
    [problem(503, 'SERVICE_UNAVAILABLE'), 'Signing in is unavailable right now.'],
    [problem(500, 'INTERNAL_ERROR', { detail: 'Unexpected error.' }), 'Unexpected error.']
  ])('shows the message for %o', async (error, message) => {
    const screen = await render(<SignInPage onSubmit={vi.fn()} error={error} />);
    await expect.element(screen.getByRole('alert')).toMatchTextContent(message);
  });

  test('puts 422 field errors on their field, not in the alert', async () => {
    const error = problem(422, 'VALIDATION_FAILED', { errors: [{ field: 'username', message: 'Too long' }] });
    const screen = await render(<SignInPage onSubmit={vi.fn()} error={error} />);
    await expect.element(screen.getByRole('textbox', { name: 'Username' })).toHaveAttribute('aria-invalid', 'true');
    await expect.element(screen.getByText('Too long')).toBeInTheDocument();
    await expect.element(screen.getByRole('alert')).not.toBeInTheDocument();
  });
});
