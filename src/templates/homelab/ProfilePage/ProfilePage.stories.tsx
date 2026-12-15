import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { problem, sampleUser } from '../shared/fixtures';
import { ProfilePage } from './ProfilePage';

const meta = {
  title: 'Templates/Homelab/ProfilePage',
  component: ProfilePage,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: { user: sampleUser, changePassword: { onSubmit: fn() } }
} satisfies Meta<typeof ProfilePage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Admin: Story = { args: { user: { ...sampleUser, role: 'ADMIN', display_name: 'Admin', username: 'admin' } } };
export const Child: Story = { args: { user: { ...sampleUser, role: 'CHILD' } } };
export const WrongPassword: Story = { args: { changePassword: { onSubmit: fn(), error: problem(400, 'WRONG_PASSWORD') } } };
export const PasswordChanged: Story = { args: { changePassword: { onSubmit: fn(), success: true } } };
