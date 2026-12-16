import { render } from 'vitest-browser-react';
import { describe, expect, test } from 'vitest';
import { problem, sampleUser } from '../shared/fixtures';
import { MemberDetailPage } from './MemberDetailPage';

describe('MemberDetailPage', () => {
  test('shows the member’s name as the heading, with username, role, status and join date', async () => {
    const screen = await render(<MemberDetailPage member={sampleUser} />);
    await expect.element(screen.getByRole('heading', { level: 1, name: 'Sofía' })).toBeInTheDocument();
    await expect.element(screen.getByText('@sofia')).toBeInTheDocument();
    await expect.element(screen.getByText('Adult', { exact: true })).toBeInTheDocument();
    await expect.element(screen.getByText('Active', { exact: true })).toBeInTheDocument();
    await expect.element(screen.getByText('December 10, 2026')).toBeInTheDocument();
  });

  test('shows a deactivated member as deactivated', async () => {
    const screen = await render(<MemberDetailPage member={{ ...sampleUser, is_active: false }} />);
    await expect.element(screen.getByText('Deactivated')).toBeInTheDocument();
    await expect.element(screen.getByText('Active', { exact: true })).not.toBeInTheDocument();
  });

  test('shows a loading status without a member', async () => {
    const screen = await render(<MemberDetailPage />);
    await expect.element(screen.getByRole('status')).toHaveTextContent('Loading member…');
  });

  test('shows NOT_FOUND as an alert', async () => {
    const screen = await render(<MemberDetailPage error={problem(404, 'NOT_FOUND')} />);
    await expect.element(screen.getByRole('alert')).toHaveTextContent('This member doesn’t exist or isn’t in your family.');
  });

  test('falls back to the API detail for other errors', async () => {
    const screen = await render(<MemberDetailPage error={problem(500, 'INTERNAL_ERROR', { detail: 'Unexpected error.' })} />);
    await expect.element(screen.getByRole('alert')).toHaveTextContent('Unexpected error.');
  });

  test('links back to the members list when backHref is given', async () => {
    const screen = await render(<MemberDetailPage member={sampleUser} backHref="/members" />);
    await expect.element(screen.getByRole('link', { name: '← All members' })).toHaveAttribute('href', '/members');
  });

  test('keeps the back link on errors', async () => {
    const screen = await render(<MemberDetailPage error={problem(404, 'NOT_FOUND')} backHref="/members" />);
    await expect.element(screen.getByRole('link', { name: '← All members' })).toHaveAttribute('href', '/members');
  });

  test('has no back link without backHref', async () => {
    const screen = await render(<MemberDetailPage member={sampleUser} />);
    await expect.element(screen.getByRole('heading', { level: 1, name: 'Sofía' })).toBeInTheDocument();
    await expect.element(screen.getByRole('link', { name: '← All members' })).not.toBeInTheDocument();
  });
});
