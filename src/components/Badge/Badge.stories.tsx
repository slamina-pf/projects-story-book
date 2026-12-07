import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge } from './Badge';

const meta = {
  title: 'Components/Badge',
  component: Badge,
  tags: ['autodocs'],
  args: { label: 'Badge' },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: { variant: 'primary' },
};

export const Secondary: Story = {
  args: { variant: 'secondary' },
};

export const Success: Story = {
  args: { variant: 'success' },
};

export const Danger: Story = {
  args: { variant: 'danger' },
};

export const Warning: Story = {
  args: { variant: 'warning' },
};

export const Info: Story = {
  args: { variant: 'info' },
};

export const Accent: Story = { args: { variant: 'accent' } };
export const Inverse: Story = { args: { variant: 'inverse' } };
export const SubtleAppearance: Story = { args: { appearance: 'subtle' } };
export const OutlineAppearance: Story = { args: { appearance: 'outline' } };
export const Pill: Story = { args: { pill: true, label: '99+' } };
export const Large: Story = { args: { size: 'large' } };

/** Badges scale with the surrounding text. */
export const InHeading: Story = {
  render: (args) => (
    <h2 className="text-2xl font-medium">
      Example heading <Badge {...args} />
    </h2>
  )
};

/** A count with screen-reader context. */
export const WithScreenReaderLabel: Story = { args: { label: '4', srLabel: 'unread messages', variant: 'danger', pill: true } };
