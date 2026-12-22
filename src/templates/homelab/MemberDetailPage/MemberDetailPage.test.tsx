import { render } from 'vitest-browser-react';
import { describe, expect, test, vi } from 'vitest';
import { adminPermissions, problem, sampleAdultMe, sampleAvatarUrl, sampleSessions, sampleUser } from '../shared/fixtures';
import { MemberDetailPage, type MemberDetailPageProps } from './MemberDetailPage';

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

describe('MemberDetailPage admin tools', () => {
  const member = { ...sampleUser, avatar_file_id: 'f1' };
  const sessions = sampleSessions.map((s) => ({ ...s, current: false }));
  const full = (props: Partial<MemberDetailPageProps> = {}) =>
    render(
      <MemberDetailPage
        member={member}
        avatarUrl={sampleAvatarUrl}
        permissions={adminPermissions}
        edit={{ onSubmit: vi.fn() }}
        avatar={{ onUpload: vi.fn(), onRemove: vi.fn() }}
        status={{ onDeactivate: vi.fn(), onReactivate: vi.fn() }}
        resetPassword={{ onSubmit: vi.fn() }}
        sessions={{ sessions, onSignOut: vi.fn(), onSignOutEverywhere: vi.fn() }}
        {...props}
      />
    );

  test('shows colour, birthday and a pending password change in the details', async () => {
    const screen = await render(<MemberDetailPage member={{ ...sampleUser, must_change_password: true }} />);
    await expect.element(screen.getByText('#C2185B')).toBeInTheDocument();
    await expect.element(screen.getByText('April 23, 1990')).toBeInTheDocument();
    await expect.element(screen.getByText('Must choose a new password')).toBeInTheDocument();
  });

  test('shows every admin section with users.write and sessions.manage', async () => {
    const screen = await full();
    for (const name of ['Edit member', 'Picture', 'Devices', 'Reset password', 'Deactivate member']) {
      await expect.element(screen.getByRole('region', { name })).toBeInTheDocument();
    }
  });

  test('shows no admin section without the permissions', async () => {
    const screen = await full({ permissions: sampleAdultMe.permissions });
    await expect.element(screen.getByRole('region', { name: 'Details' })).toBeInTheDocument();
    for (const name of ['Edit member', 'Picture', 'Devices', 'Reset password', 'Deactivate member']) {
      await expect.element(screen.getByRole('region', { name })).not.toBeInTheDocument();
    }
  });

  test('for yourself: role locked, no reset or deactivate', async () => {
    const screen = await full({ isSelf: true });
    await expect.element(screen.getByRole('combobox', { name: 'Role' })).toBeDisabled();
    await expect.element(screen.getByRole('region', { name: 'Reset password' })).not.toBeInTheDocument();
    await expect.element(screen.getByRole('region', { name: 'Deactivate member' })).not.toBeInTheDocument();
  });

  test('submits a role change with the other changes', async () => {
    const onSubmit = vi.fn();
    const screen = await full({ edit: { onSubmit } });
    await screen.getByRole('combobox', { name: 'Role' }).selectOptions('ADMIN');
    await screen.getByRole('button', { name: 'Save changes' }).click();
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ role: 'ADMIN' });
  });

  test('shows LAST_ADMIN on the role field', async () => {
    const screen = await full({ edit: { onSubmit: vi.fn(), error: problem(409, 'LAST_ADMIN') } });
    await expect.element(screen.getByRole('combobox', { name: 'Role' })).toHaveAttribute('aria-invalid', 'true');
    await expect.element(screen.getByText('The family needs at least one active admin. Make someone else an admin first.')).toBeInTheDocument();
  });

  test('deactivates only after confirming', async () => {
    const onDeactivate = vi.fn();
    const screen = await full({ status: { onDeactivate, onReactivate: vi.fn() } });
    await screen.getByRole('button', { name: 'Deactivate', exact: true }).click();
    expect(onDeactivate).not.toHaveBeenCalled();
    await expect.element(screen.getByRole('group', { name: 'Deactivate' })).toHaveFocus();
    await screen.getByRole('button', { name: 'Cancel' }).click();
    await screen.getByRole('button', { name: 'Deactivate', exact: true }).click();
    await screen.getByRole('button', { name: 'Yes, deactivate Sofía' }).click();
    expect(onDeactivate).toHaveBeenCalledTimes(1);
  });

  test('reactivates a deactivated member in one click', async () => {
    const onReactivate = vi.fn();
    const screen = await full({ member: { ...member, is_active: false }, status: { onDeactivate: vi.fn(), onReactivate } });
    await expect.element(screen.getByRole('region', { name: 'Reactivate member' })).toBeInTheDocument();
    await screen.getByRole('button', { name: 'Reactivate' }).click();
    expect(onReactivate).toHaveBeenCalledTimes(1);
  });

  test('shows a status error such as LAST_ADMIN', async () => {
    const screen = await full({ status: { onDeactivate: vi.fn(), onReactivate: vi.fn(), error: problem(409, 'LAST_ADMIN') } });
    await expect.element(screen.getByRole('region', { name: 'Deactivate member' }).getByRole('alert')).toMatchTextContent('at least one active admin');
  });

  test('resets the password after the checks', async () => {
    const onSubmit = vi.fn();
    const screen = await full({ resetPassword: { onSubmit } });
    await screen.getByLabelText('Temporary password', { exact: true }).fill('temporary pass 1');
    await screen.getByLabelText('Confirm temporary password').fill('temporary pass 2');
    await screen.getByRole('button', { name: 'Reset password' }).click();
    await expect.element(screen.getByText('The passwords don’t match.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
    await screen.getByLabelText('Confirm temporary password').fill('temporary pass 1');
    await screen.getByRole('button', { name: 'Reset password' }).click();
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ new_password: 'temporary pass 1' });
  });

  test('confirms a reset', async () => {
    const screen = await full({ resetPassword: { onSubmit: vi.fn(), success: true } });
    await expect.element(screen.getByRole('region', { name: 'Reset password' }).getByRole('alert')).toMatchTextContent('Sofía was signed out everywhere.');
  });

  test('lists the member’s devices, signs one out, and everywhere after confirming', async () => {
    const onSignOut = vi.fn();
    const onSignOutEverywhere = vi.fn();
    const screen = await full({ sessions: { sessions, onSignOut, onSignOutEverywhere } });
    const devices = screen.getByRole('region', { name: 'Devices' });
    await expect.element(devices.getByText('Safari on iPhone')).toBeInTheDocument();
    await expect.element(devices.getByRole('button', { name: 'Sign out here' })).not.toBeInTheDocument();
    await devices.getByRole('button', { name: 'Sign out', exact: true }).first().click();
    expect(onSignOut).toHaveBeenCalledExactlyOnceWith(sessions[0].id);
    await devices.getByRole('button', { name: 'Sign out everywhere' }).click();
    await devices.getByRole('button', { name: 'Yes, sign out everywhere' }).click();
    expect(onSignOutEverywhere).toHaveBeenCalledTimes(1);
  });

  test('says when the member is signed in nowhere', async () => {
    const screen = await full({ sessions: { sessions: [], onSignOut: vi.fn(), onSignOutEverywhere: vi.fn() } });
    await expect.element(screen.getByText('Sofía isn’t signed in anywhere.')).toBeInTheDocument();
    await expect.element(screen.getByRole('button', { name: 'Sign out everywhere' })).not.toBeInTheDocument();
  });

  test('shows the member’s picture in the admin picture section', async () => {
    const screen = await full();
    await expect.element(screen.getByRole('region', { name: 'Picture' }).getByRole('img', { name: 'Sofía' })).toHaveAttribute('src', sampleAvatarUrl('f1'));
  });
});
