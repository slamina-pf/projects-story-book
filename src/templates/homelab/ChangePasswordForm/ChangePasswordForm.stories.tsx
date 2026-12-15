import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { problem } from '../shared/fixtures';
import { ChangePasswordForm } from './ChangePasswordForm';

const meta = {
  title: 'Templates/Homelab/ChangePasswordForm',
  component: ChangePasswordForm,
  tags: ['autodocs'],
  args: { onSubmit: fn() }
} satisfies Meta<typeof ChangePasswordForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Submitting: Story = { args: { submitting: true } };
/** 400 `WRONG_PASSWORD`: shown on the current-password field */
export const WrongPassword: Story = { args: { error: problem(400, 'WRONG_PASSWORD') } };
/** 429 `TOO_MANY_REQUESTS` */
export const TooManyAttempts: Story = { args: { error: problem(429, 'TOO_MANY_REQUESTS', { retryAfterSeconds: 60 }) } };
export const Success: Story = { args: { success: true } };
