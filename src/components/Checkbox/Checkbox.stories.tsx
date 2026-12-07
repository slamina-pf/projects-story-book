import type { Meta, StoryObj } from '@storybook/react-vite';
import { Checkbox } from './Checkbox';

const meta = {
  title: 'Components/Checkbox',
  component: Checkbox,
  tags: ['autodocs'],
  args: { label: 'Remember me' }
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Checked: Story = { args: { defaultChecked: true } };
export const WithDescription: Story = { args: { description: 'You can change this later in settings.' } };
export const Disabled: Story = { args: { disabled: true } };
export const DisabledChecked: Story = { args: { disabled: true, defaultChecked: true } };
export const Small: Story = { args: { size: 'small' } };
export const Large: Story = { args: { size: 'large' } };
export const Success: Story = { args: { variant: 'success', defaultChecked: true } };
export const Danger: Story = { args: { variant: 'danger', defaultChecked: true } };
export const Warning: Story = { args: { variant: 'warning', defaultChecked: true } };
export const Info: Story = { args: { variant: 'info', defaultChecked: true } };
export const Invalid: Story = { args: { invalid: true } };
export const Card: Story = { args: { card: true, description: 'Includes everything in the free plan.' } };
export const Indeterminate: Story = { args: { label: 'Select all', indeterminate: true } };
