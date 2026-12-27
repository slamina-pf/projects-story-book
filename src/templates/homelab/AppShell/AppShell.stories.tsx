import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { DevicesPage } from '../DevicesPage/DevicesPage';
import { MembersPage } from '../MembersPage/MembersPage';
import { ProfilePage } from '../ProfilePage/ProfilePage';
import { AuditLogPage } from '../AuditLogPage/AuditLogPage';
import { ShoppingListsPage } from '../ShoppingListsPage/ShoppingListsPage';
import { sampleAdmin, sampleAdultMe, sampleAuditEvents, sampleAvatarUrl, sampleMe, sampleMembers, sampleSessions, sampleShoppingLists, sampleUser } from '../shared/fixtures';
import { AppShell } from './AppShell';

const meta = {
  title: 'Templates/Homelab/AppShell',
  component: AppShell,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: {
    user: sampleUser,
    current: 'profile',
    onSignOut: fn(),
    children: <ProfilePage user={sampleUser} changePassword={{ onSubmit: fn() }} />
  }
} satisfies Meta<typeof AppShell>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Profile: Story = {};
export const Devices: Story = {
  args: { current: 'devices', children: <DevicesPage sessions={sampleSessions} onSignOutDevice={fn()} onSignOutHere={fn()} /> }
};
/** ADMINs also get "Add member" */
export const Admin: Story = {
  args: { user: sampleAdmin, current: 'members', children: <MembersPage members={sampleMembers} memberHref={(id) => `#${id}`} canAddMember /> }
};
/** `shopping.read` adds "Shopping" */
export const Shopping: Story = {
  args: { user: sampleAdultMe, current: 'shopping', children: <ShoppingListsPage user={sampleAdultMe} lists={sampleShoppingLists} members={sampleMembers} listHref={(id) => `#${id}`} create={{ onSubmit: fn() }} /> }
};
/** Permissions from `GET /users/me` add "Add member" and "Security log"; with a picture */
export const AdminWithPermissions: Story = {
  args: {
    user: { ...sampleMe, avatar_file_id: 'f1' },
    avatarUrl: sampleAvatarUrl,
    current: 'audit',
    children: <AuditLogPage events={sampleAuditEvents} members={sampleMembers} onFiltersChange={fn()} />
  }
};
export const SigningOut: Story = { args: { signingOut: true } };
export const Tablet: Story = { globals: { viewport: { value: 'tablet' } } };
export const Mobile: Story = { globals: { viewport: { value: 'mobile1' } } };
