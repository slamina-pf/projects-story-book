import type { Meta, StoryObj } from '@storybook/react-vite';
import { Range } from './Range';

const meta = {
  title: 'Components/Range',
  component: Range,
  tags: ['autodocs'],
  args: { 'aria-label': 'Example range' }
} satisfies Meta<typeof Range>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Success: Story = { args: { variant: 'success', defaultValue: 70 } };
export const Danger: Story = { args: { variant: 'danger', defaultValue: 30 } };
export const Disabled: Story = { args: { disabled: true } };
export const MinMaxStep: Story = { args: { min: 0, max: 5, step: 0.5, defaultValue: 2.5, showValue: true } };
export const ValueBubble: Story = { args: { showValue: true, formatValue: (value: number) => `$${value}` } };
export const Ticks: Story = {
  args: { min: 0, max: 100, step: 25, defaultValue: 50, ticks: [{ value: 0, label: '0' }, { value: 25 }, { value: 50, label: '50' }, { value: 75 }, { value: 100, label: '100' }] }
};
