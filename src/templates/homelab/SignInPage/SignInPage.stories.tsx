import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { problem } from '../shared/fixtures';
import { SignInPage } from './SignInPage';

const meta = {
  title: 'Templates/Homelab/SignInPage',
  component: SignInPage,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: { onSubmit: fn() }
} satisfies Meta<typeof SignInPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Submitting: Story = { args: { submitting: true } };
/** 401 `INVALID_CREDENTIALS` */
export const WrongCredentials: Story = { args: { error: problem(401, 'INVALID_CREDENTIALS') } };
/** 429 `TOO_MANY_REQUESTS`, with the `Retry-After` header passed as `retryAfterSeconds` */
export const TooManyAttempts: Story = { args: { error: problem(429, 'TOO_MANY_REQUESTS', { retryAfterSeconds: 840 }) } };
/** 503 `SERVICE_UNAVAILABLE` (the rate limiter can't reach Redis) */
export const Unavailable: Story = { args: { error: problem(503, 'SERVICE_UNAVAILABLE') } };
/** 422 `VALIDATION_FAILED`: field errors appear next to their fields */
export const ValidationFailed: Story = {
  args: { error: problem(422, 'VALIDATION_FAILED', { errors: [{ field: 'username', message: 'String should have at most 32 characters' }] }) }
};
