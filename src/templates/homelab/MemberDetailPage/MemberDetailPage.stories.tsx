import type { Meta, StoryObj } from '@storybook/react-vite';
import { problem, sampleUser } from '../shared/fixtures';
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
