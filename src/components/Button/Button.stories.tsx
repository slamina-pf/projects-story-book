import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Button } from './Button';

const meta = {
  title: 'Components/Button',
  component: Button,
  tags: ['autodocs'],
  args: { onClick: fn() },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: { variant: 'primary', label: 'Button' },
};

export const Secondary: Story = {
  args: { variant: 'secondary', label: 'Button' },
};

export const Success: Story = {
  args: { variant: 'success', label: 'Button' },
};

export const Danger: Story = {
  args: { variant: 'danger', label: 'Button' },
};

export const Warning: Story = {
  args: { variant: 'warning', label: 'Button' },
};

export const Info: Story = {
  args: { variant: 'info', label: 'Button' },
};

export const Medium: Story = {
  args: { size: 'medium', label: 'Button' },
};

export const Large: Story = {
  args: { size: 'large', label: 'Button' },
};

export const Small: Story = {
  args: { size: 'small', label: 'Button' },
};
