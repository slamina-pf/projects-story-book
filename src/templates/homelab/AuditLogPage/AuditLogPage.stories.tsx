import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { problem, sampleAuditEvents, sampleMembers } from '../shared/fixtures';
import { AuditLogPage } from './AuditLogPage';

const meta = {
  title: 'Templates/Homelab/AuditLogPage',
  component: AuditLogPage,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: { events: sampleAuditEvents, members: sampleMembers, onFiltersChange: fn(), onLoadMore: fn() }
} satisfies Meta<typeof AuditLogPage>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One of each event type */
export const Default: Story = {};
export const MorePages: Story = { args: { hasMore: true } };
export const Filtered: Story = {
  args: { filters: { type: 'LOGIN_FAILED', subject_user_id: sampleMembers[2].id }, events: sampleAuditEvents.filter((e) => e.type === 'LOGIN_FAILED') }
};
export const NoMatches: Story = { args: { filters: { type: 'PASSWORD_RESET' }, events: [] } };
export const Loading: Story = { args: { events: [], loading: true } };
/** 403 `FORBIDDEN`: the user lacks `audit.read` */
export const Forbidden: Story = { args: { events: [], error: problem(403, 'FORBIDDEN') } };
