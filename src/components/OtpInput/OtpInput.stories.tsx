import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { OtpInput } from './OtpInput';

const meta = {
  title: 'Components/OtpInput',
  component: OtpInput,
  tags: ['autodocs'],
  args: { 'aria-label': 'Verification code', onChange: fn(), onComplete: fn() }
} satisfies Meta<typeof OtpInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Connected: Story = { args: { connected: true } };
export const FourDigitPin: Story = { args: { length: 4, 'aria-label': 'PIN' } };
export const WithSeparator: Story = { args: { groups: [3, 3] } };
export const ConnectedGroups: Story = { args: { groups: [3, 3], connected: true } };
export const Alphanumeric: Story = { args: { type: 'alphanumeric', length: 8, groups: [4, 4] } };
export const Masked: Story = { args: { length: 4, mask: true, defaultValue: '12' } };
export const Small: Story = { args: { size: 'small' } };
export const Large: Story = { args: { size: 'large' } };
export const Disabled: Story = { args: { disabled: true, defaultValue: '123' } };
export const Invalid: Story = { args: { invalid: true, defaultValue: '123456' } };
