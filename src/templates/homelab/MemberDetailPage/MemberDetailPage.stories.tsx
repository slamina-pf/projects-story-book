import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { adminPermissions, problem, sampleAvatarUrl, sampleMembers, sampleSessions, sampleUser } from '../shared/fixtures';
import { MemberDetailPage } from './MemberDetailPage';

const meta = {
  title: 'Templates/Homelab/MemberDetailPage',
  component: MemberDetailPage,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' }
} satisfies Meta<typeof MemberDetailPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { member: sampleUser } };
export const Deactivated: Story = { args: { member: { ...sampleUser, is_active: false, role: 'GUEST' } } };
export const Loading: Story = { args: {} };
/** 404 `NOT_FOUND`: no such member, or one from another family */
export const NotFound: Story = { args: { error: problem(404, 'NOT_FOUND') } };
/** With a link back to the members list */
export const WithBackLink: Story = { args: { member: sampleUser, backHref: '#members' } };

const adminTools = {
  permissions: adminPermissions,
  avatarUrl: sampleAvatarUrl,
  edit: { onSubmit: fn() },
  avatar: { onUpload: fn(), onRemove: fn() },
  status: { onDeactivate: fn(), onReactivate: fn() },
  resetPassword: { onSubmit: fn() },
  sessions: { sessions: sampleSessions.map((s) => ({ ...s, current: false })), onSignOut: fn(), onSignOutEverywhere: fn() }
};

/** An ADMIN (`users.write`, `sessions.manage`) viewing a member: every tool */
export const AdminView: Story = { args: { member: sampleMembers[2], ...adminTools } };
/** An ADMIN on their own page: role locked, no reset or deactivate */
export const AdminViewingSelf: Story = { args: { member: sampleMembers[0], isSelf: true, ...adminTools } };
export const AdminViewDeactivated: Story = { args: { member: sampleMembers[3], ...adminTools } };
/** 409 `LAST_ADMIN` on demoting the only admin */
export const LastAdmin: Story = {
  args: { member: sampleMembers[0], ...adminTools, edit: { onSubmit: fn(), error: problem(409, 'LAST_ADMIN') }, status: { onDeactivate: fn(), onReactivate: fn(), error: problem(409, 'LAST_ADMIN') } }
};
export const PasswordResetDone: Story = { args: { member: sampleMembers[2], ...adminTools, resetPassword: { onSubmit: fn(), success: true } } };
export const NoDevices: Story = { args: { member: sampleMembers[2], ...adminTools, sessions: { sessions: [], onSignOut: fn(), onSignOutEverywhere: fn() } } };
