import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { ButtonClose } from './ButtonClose';

const meta = {
  title: 'Components/ButtonClose',
  component: ButtonClose,
  tags: ['autodocs'],
  args: { onClick: fn() },
} satisfies Meta<typeof ButtonClose>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Small: Story = {
  args: { size: 'small' },
};

export const Medium: Story = {
  args: { size: 'medium' },
};

export const Large: Story = {
  args: { size: 'large' },
};

export const CustomLabel: Story = {
  args: { label: 'Dismiss notification' },
};

export const Disabled: Story = { args: { disabled: true } };
