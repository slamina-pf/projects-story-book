import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { problem, sampleSessions } from '../shared/fixtures';
import { DevicesPage } from './DevicesPage';

const meta = {
  title: 'Templates/Homelab/DevicesPage',
  component: DevicesPage,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: { sessions: sampleSessions, onSignOutDevice: fn(), onSignOutHere: fn(), onLoadMore: fn() }
} satisfies Meta<typeof DevicesPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const OnlyThisDevice: Story = { args: { sessions: sampleSessions.slice(0, 1) } };
/** The API returned a `next_cursor` */
export const HasMore: Story = { args: { hasMore: true } };
export const LoadingMore: Story = { args: { hasMore: true, loading: true } };
export const SigningOutADevice: Story = { args: { pendingId: sampleSessions[1].id } };
export const Loading: Story = { args: { sessions: [], loading: true } };
export const Empty: Story = { args: { sessions: [] } };
/** 404 `NOT_FOUND` after signing out a device that was already gone */
export const AlreadySignedOut: Story = { args: { error: problem(404, 'NOT_FOUND') } };
