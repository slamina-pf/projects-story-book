import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { problem, sampleAvatarUrl, sampleMembers } from '../shared/fixtures';
import { MembersPage } from './MembersPage';

const meta = {
  title: 'Templates/Homelab/MembersPage',
  component: MembersPage,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: { members: sampleMembers, memberHref: (id: string) => `#members/${id}`, onLoadMore: fn() }
} satisfies Meta<typeof MembersPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** The caller is an ADMIN */
export const CanAddMember: Story = { args: { canAddMember: true } };
/** The API returned a `next_cursor` */
export const HasMore: Story = { args: { hasMore: true } };
export const LoadingMore: Story = { args: { hasMore: true, loading: true } };
export const Loading: Story = { args: { members: [], loading: true } };
export const Empty: Story = { args: { members: [] } };
/** 400 `INVALID_CURSOR` while loading more */
export const InvalidCursor: Story = { args: { error: problem(400, 'INVALID_CURSOR') } };
/** Members' pictures (Leo has one; the others show initials) */
export const WithPictures: Story = { args: { avatarUrl: sampleAvatarUrl } };
