import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { problem, sampleUser } from '../shared/fixtures';
import { AddMemberPage } from './AddMemberPage';

const meta = {
  title: 'Templates/Homelab/AddMemberPage',
  component: AddMemberPage,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: { onSubmit: fn(), onAddAnother: fn() }
} satisfies Meta<typeof AddMemberPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Submitting: Story = { args: { submitting: true } };
/** 409 `USERNAME_TAKEN`: shown on the username field */
export const UsernameTaken: Story = { args: { error: problem(409, 'USERNAME_TAKEN') } };
/** 403 `FORBIDDEN`: the signed-in user isn't an admin */
export const NotAnAdmin: Story = { args: { error: problem(403, 'FORBIDDEN') } };
/** 422 `VALIDATION_FAILED` from the API */
export const ValidationFailed: Story = {
  args: { error: problem(422, 'VALIDATION_FAILED', { errors: [{ field: 'display_name', message: 'String should have at most 100 characters' }] }) }
};
export const Created: Story = { args: { created: { ...sampleUser, role: 'CHILD' } } };
/** Created with `must_change_password` */
export const CreatedMustChangePassword: Story = { args: { created: { ...sampleUser, role: 'CHILD', must_change_password: true } } };
/** With a link to the new member's page */
export const CreatedWithLink: Story = { args: { created: { ...sampleUser, role: 'CHILD' }, memberHref: (id: string) => `#members/${id}` } };
