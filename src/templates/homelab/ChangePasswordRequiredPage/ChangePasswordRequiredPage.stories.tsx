import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { problem } from '../shared/fixtures';
import { ChangePasswordRequiredPage } from './ChangePasswordRequiredPage';

const meta = {
  title: 'Templates/Homelab/ChangePasswordRequiredPage',
  component: ChangePasswordRequiredPage,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: { displayName: 'Leo', changePassword: { onSubmit: fn() }, onSignOut: fn(), continueHref: '#' }
} satisfies Meta<typeof ChangePasswordRequiredPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** 400 `WRONG_PASSWORD`: the temporary password was mistyped */
export const WrongTemporaryPassword: Story = { args: { changePassword: { onSubmit: fn(), error: problem(400, 'WRONG_PASSWORD') } } };
export const Submitting: Story = { args: { changePassword: { onSubmit: fn(), submitting: true } } };
/** Changed: the app can continue to the home page */
export const Done: Story = { args: { changePassword: { onSubmit: fn(), success: true } } };
