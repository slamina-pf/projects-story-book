import { render } from 'vitest-browser-react';
import { describe, expect, test, vi } from 'vitest';
import { problem, sampleUser } from '../shared/fixtures';
import { AddMemberPage } from './AddMemberPage';

type Screen = Awaited<ReturnType<typeof render>>;

const fill = async (screen: Screen, { name = 'Sofía', username = 'sofia', password = 'correct horse battery' } = {}) => {
  if (name) await screen.getByRole('textbox', { name: 'Display name' }).fill(name);
  if (username) await screen.getByRole('textbox', { name: 'Username' }).fill(username);
  if (password) await screen.getByLabelText('Password', { exact: true }).fill(password);
};

describe('AddMemberPage', () => {
  test('renders the form with every field and the four roles', async () => {
    const screen = await render(<AddMemberPage onSubmit={vi.fn()} />);
    await expect.element(screen.getByRole('heading', { level: 1, name: 'Add a family member' })).toBeInTheDocument();
    await expect.element(screen.getByRole('textbox', { name: 'Display name' })).toBeInTheDocument();
    await expect.element(screen.getByRole('textbox', { name: 'Username' })).toBeInTheDocument();
    await expect.element(screen.getByLabelText('Password', { exact: true })).toHaveAttribute('type', 'password');
    expect(screen.getByRole('option').elements().map((o) => o.textContent)).toEqual(['Adult', 'Child', 'Guest', 'Admin']);
  });

  test('submits the API body once, with the username normalised', async () => {
    const onSubmit = vi.fn();
    const screen = await render(<AddMemberPage onSubmit={onSubmit} />);
    await fill(screen, { username: ' Sofia ' });
    await screen.getByRole('combobox', { name: 'Role' }).selectOptions('CHILD');
    await screen.getByRole('button', { name: 'Add member' }).click();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({ username: 'sofia', display_name: 'Sofía', password: 'correct horse battery', role: 'CHILD', must_change_password: true });
  });

  test('asks the member to choose their own password by default, and can be turned off', async () => {
    const onSubmit = vi.fn();
    const screen = await render(<AddMemberPage onSubmit={onSubmit} />);
    const box = screen.getByRole('checkbox', { name: 'Ask them to choose their own password' });
    await expect.element(box).toBeChecked();
    await box.click();
    await fill(screen);
    await screen.getByRole('button', { name: 'Add member' }).click();
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ must_change_password: false }));
  });

  test('the confirmation says when they must choose their own password', async () => {
    const screen = await render(<AddMemberPage onSubmit={vi.fn()} created={{ ...sampleUser, must_change_password: true }} />);
    await expect.element(screen.getByRole('alert')).toMatchTextContent('then choose their own.');
  });

  test('describes the selected role', async () => {
    const screen = await render(<AddMemberPage onSubmit={vi.fn()} />);
    await expect.element(screen.getByRole('combobox', { name: 'Role' })).toHaveAccessibleDescription('A grown-up member of the family.');
    await screen.getByRole('combobox', { name: 'Role' }).selectOptions('ADMIN');
    await expect.element(screen.getByRole('combobox', { name: 'Role' })).toHaveAccessibleDescription('Manages the family: adds and manages members, sees the security log.');
  });

  test.each([
    [{ username: 'so' }, 'Use 3–32 lowercase letters, digits, “.”, “_” or “-”.'],
    [{ username: 'sofía!' }, 'Use 3–32 lowercase letters, digits, “.”, “_” or “-”.'],
    [{ name: '' }, 'Enter the name to show in the app.'],
    [{ password: 'short' }, 'Use at least 8 characters.']
  ])('does not submit %o', async (overrides, message) => {
    const onSubmit = vi.fn();
    const screen = await render(<AddMemberPage onSubmit={onSubmit} />);
    await fill(screen, overrides);
    await screen.getByRole('button', { name: 'Add member' }).click();
    await expect.element(screen.getByText(message)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('shows USERNAME_TAKEN on the username field', async () => {
    const screen = await render(<AddMemberPage onSubmit={vi.fn()} error={problem(409, 'USERNAME_TAKEN')} />);
    await expect.element(screen.getByRole('textbox', { name: 'Username' })).toHaveAttribute('aria-invalid', 'true');
    await expect.element(screen.getByText('That username is already taken. Choose another.')).toBeInTheDocument();
    await expect.element(screen.getByRole('alert')).not.toBeInTheDocument();
  });

  test('shows FORBIDDEN in an alert', async () => {
    const screen = await render(<AddMemberPage onSubmit={vi.fn()} error={problem(403, 'FORBIDDEN')} />);
    await expect.element(screen.getByRole('alert')).toMatchTextContent('Only a family admin can add members.');
  });

  test('puts 422 field errors on their field', async () => {
    const error = problem(422, 'VALIDATION_FAILED', { errors: [{ field: 'display_name', message: 'Too long' }] });
    const screen = await render(<AddMemberPage onSubmit={vi.fn()} error={error} />);
    await expect.element(screen.getByRole('textbox', { name: 'Display name' })).toHaveAttribute('aria-invalid', 'true');
    await expect.element(screen.getByText('Too long')).toBeInTheDocument();
  });

  test('disables the button while submitting', async () => {
    const screen = await render(<AddMemberPage onSubmit={vi.fn()} submitting />);
    await expect.element(screen.getByRole('button', { name: 'Adding member…' })).toBeDisabled();
  });

  test('confirms the created member and offers to add another', async () => {
    const onAddAnother = vi.fn();
    const screen = await render(<AddMemberPage onSubmit={vi.fn()} created={sampleUser} onAddAnother={onAddAnother} />);
    await expect.element(screen.getByRole('alert')).toMatchTextContent('Sofía was added');
    await expect.element(screen.getByRole('alert')).toMatchTextContent('“sofia”');
    await screen.getByRole('button', { name: 'Add another member' }).click();
    expect(onAddAnother).toHaveBeenCalledTimes(1);
  });

  test('has no “Add another member” button without onAddAnother', async () => {
    const screen = await render(<AddMemberPage onSubmit={vi.fn()} created={sampleUser} />);
    await expect.element(screen.getByRole('button', { name: 'Add another member' })).not.toBeInTheDocument();
  });

  test('links to the new member when memberHref is given', async () => {
    const screen = await render(<AddMemberPage onSubmit={vi.fn()} created={sampleUser} memberHref={(id) => `/members/${id}`} />);
    await expect.element(screen.getByRole('link', { name: 'View member' })).toHaveAttribute('href', `/members/${sampleUser.id}`);
  });

  test('has no “View member” link without memberHref', async () => {
    const screen = await render(<AddMemberPage onSubmit={vi.fn()} created={sampleUser} />);
    await expect.element(screen.getByRole('alert')).toMatchTextContent('Sofía was added');
    await expect.element(screen.getByRole('link', { name: 'View member' })).not.toBeInTheDocument();
  });
});
