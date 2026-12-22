import { render } from 'vitest-browser-react';
import { describe, expect, test, vi } from 'vitest';
import type { ProfileUpdate, Role } from '../apiTypes';
import type { AvatarActions } from '../shared/AvatarField';
import { problem, sampleAvatarUrl, sampleUser } from '../shared/fixtures';
import type { ProfileFormActions } from '../shared/ProfileForm';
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

describe('ProfilePage editing', () => {
  const editable = (profile: Partial<ProfileFormActions<ProfileUpdate>> = {}, user = sampleUser) =>
    render(<ProfilePage user={user} changePassword={{ onSubmit: vi.fn() }} profile={{ onSubmit: vi.fn(), ...profile }} />);

  test('is read-only without profile, showing the birthday', async () => {
    const screen = await renderPage();
    await expect.element(screen.getByText('April 23, 1990')).toBeInTheDocument();
    await expect.element(screen.getByRole('region', { name: 'Profile' })).not.toBeInTheDocument();
    await expect.element(screen.getByRole('region', { name: 'Picture' })).not.toBeInTheDocument();
  });

  test('fills the form from the user', async () => {
    const screen = await editable();
    await expect.element(screen.getByRole('textbox', { name: 'Display name' })).toHaveValue('Sofía');
    await expect.element(screen.getByLabelText('Calendar colour')).toHaveValue('#c2185b');
    await expect.element(screen.getByLabelText('Birthday')).toHaveValue('1990-04-23');
  });

  test('submits only the changed fields, colour uppercased', async () => {
    const onSubmit = vi.fn();
    const screen = await editable({ onSubmit });
    await screen.getByRole('textbox', { name: 'Display name' }).fill('  Sofi ');
    await screen.getByLabelText('Calendar colour').fill('#00838f');
    await screen.getByRole('button', { name: 'Save changes' }).click();
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ display_name: 'Sofi', calendar_color: '#00838F' });
  });

  test('clearing the birthday sends null', async () => {
    const onSubmit = vi.fn();
    const screen = await editable({ onSubmit });
    await screen.getByLabelText('Birthday').fill('');
    await screen.getByRole('button', { name: 'Save changes' }).click();
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ birth_date: null });
  });

  test('does not submit when nothing changed', async () => {
    const onSubmit = vi.fn();
    const screen = await editable({ onSubmit });
    await screen.getByRole('button', { name: 'Save changes' }).click();
    await expect.element(screen.getByText('Nothing changed, so there was nothing to save.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test.each([
    ['display_name', '   ', 'Enter the name to show in the app.'],
    ['birth_date', '2999-01-01', 'Enter a date between 1900 and today.'],
    ['birth_date', '1899-12-31', 'Enter a date between 1900 and today.']
  ])('rejects %s %j', async (field, value, message) => {
    const onSubmit = vi.fn();
    const screen = await editable({ onSubmit });
    const control = field === 'display_name' ? screen.getByRole('textbox', { name: 'Display name' }) : screen.getByLabelText('Birthday');
    await control.fill(value);
    await screen.getByRole('button', { name: 'Save changes' }).click();
    await expect.element(screen.getByText(message)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('shows 422 errors on their fields', async () => {
    const screen = await editable({ error: problem(422, 'VALIDATION_FAILED', { errors: [{ field: 'calendar_color', message: 'String should match pattern' }] }) });
    await expect.element(screen.getByLabelText('Calendar colour')).toHaveAttribute('aria-invalid', 'true');
    await expect.element(screen.getByText('String should match pattern')).toBeInTheDocument();
  });

  test('confirms a save and starts over from the saved user', async () => {
    const screen = await editable({ saved: true }, { ...sampleUser, display_name: 'Sofi' });
    await expect.element(screen.getByText('Changes saved.')).toBeInTheDocument();
    await expect.element(screen.getByRole('textbox', { name: 'Display name' })).toHaveValue('Sofi');
  });

  test('disables saving while submitting', async () => {
    const screen = await editable({ submitting: true });
    await expect.element(screen.getByRole('button', { name: 'Saving…' })).toBeDisabled();
  });
});

describe('ProfilePage picture', () => {
  const withAvatar = (avatar: Partial<AvatarActions> = {}, user = sampleUser) =>
    render(<ProfilePage user={user} avatarUrl={sampleAvatarUrl} changePassword={{ onSubmit: vi.fn() }} avatar={{ onUpload: vi.fn(), onRemove: vi.fn(), ...avatar }} />);
  const file = (type: string, size = 10) => new File([new Uint8Array(size)], 'me.png', { type });

  test('uploads a chosen picture once', async () => {
    const onUpload = vi.fn();
    const screen = await withAvatar({ onUpload });
    const picture = file('image/png');
    await screen.getByLabelText('New picture').upload(picture);
    expect(onUpload).toHaveBeenCalledExactlyOnceWith(picture);
  });

  test.each([
    ['a non-picture', file('application/pdf'), 'That file isn’t a JPEG, PNG, WebP or GIF picture.'],
    ['a picture over the limit', file('image/jpeg', 2 * 1024 * 1024), 'That picture is too big. The limit is 1 MB.']
  ])('refuses %s without uploading', async (_, picture, message) => {
    const onUpload = vi.fn();
    const screen = await withAvatar({ onUpload, maxBytes: 1024 * 1024 });
    await screen.getByLabelText('New picture').upload(picture);
    await expect.element(screen.getByText(message)).toBeInTheDocument();
    expect(onUpload).not.toHaveBeenCalled();
  });

  test('shows the picture and removes it', async () => {
    const onRemove = vi.fn();
    const screen = await withAvatar({ onRemove }, { ...sampleUser, avatar_file_id: 'f1' });
    await expect.element(screen.getByRole('img', { name: 'Sofía' })).toHaveAttribute('src', sampleAvatarUrl('f1'));
    await screen.getByRole('button', { name: 'Remove picture' }).click();
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  test('has no remove button without a picture, and shows initials', async () => {
    const screen = await withAvatar();
    await expect.element(screen.getByRole('img', { name: 'Sofía' })).toHaveTextContent('S');
    await expect.element(screen.getByRole('button', { name: 'Remove picture' })).not.toBeInTheDocument();
  });

  test.each([
    ['INVALID_IMAGE', 415, 'That picture is damaged or can’t be read. Try another one.'],
    ['CONTENT_TOO_LARGE', 413, 'That picture is too big. Choose a smaller one.'],
    ['SERVICE_UNAVAILABLE', 503, 'Pictures can’t be saved right now. Try again in a moment.']
  ])('shows %s', async (code, status, message) => {
    const screen = await withAvatar({ error: problem(status, code) });
    await expect.element(screen.getByRole('alert')).toHaveTextContent(message);
  });

  test('disables the controls while uploading', async () => {
    const screen = await withAvatar({ uploading: true }, { ...sampleUser, avatar_file_id: 'f1' });
    await expect.element(screen.getByLabelText('New picture')).toBeDisabled();
    await expect.element(screen.getByRole('status')).toHaveTextContent('Uploading picture…');
    await expect.element(screen.getByRole('button', { name: 'Remove picture' })).toBeDisabled();
  });
});
