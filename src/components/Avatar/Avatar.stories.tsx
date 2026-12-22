import type { Meta, StoryObj } from '@storybook/react-vite';
import { Avatar } from './Avatar';

const picture = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#1E6091"/><circle cx="32" cy="26" r="12" fill="#E0F2FE"/><path d="M10 60a22 22 0 0 1 44 0z" fill="#E0F2FE"/></svg>'
)}`;

const meta = {
  title: 'Components/Avatar',
  component: Avatar,
  tags: ['autodocs'],
  args: { name: 'Sofía Pérez' }
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** No picture: the initials */
export const Initials: Story = {};
export const WithPicture: Story = { args: { src: picture } };
/** The picture fails to load: falls back to the initials */
export const BrokenPicture: Story = { args: { src: 'data:image/png;base64,broken' } };
export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      <Avatar {...args} size="small" />
      <Avatar {...args} size="medium" />
      <Avatar {...args} size="large" />
      <Avatar {...args} size="xlarge" />
      <Avatar {...args} size="xlarge" src={picture} />
    </div>
  )
};
