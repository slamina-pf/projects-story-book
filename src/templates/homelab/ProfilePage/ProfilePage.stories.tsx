import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { problem, sampleAvatarUrl, sampleUser } from '../shared/fixtures';
import { ProfilePage } from './ProfilePage';

const meta = {
  title: 'Templates/Homelab/ProfilePage',
  component: ProfilePage,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: { user: sampleUser, changePassword: { onSubmit: fn() } }
} satisfies Meta<typeof ProfilePage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Admin: Story = { args: { user: { ...sampleUser, role: 'ADMIN', display_name: 'Admin', username: 'admin' } } };
export const Child: Story = { args: { user: { ...sampleUser, role: 'CHILD' } } };
/** Change password: request in flight */
export const ChangingPassword: Story = { args: { changePassword: { onSubmit: fn(), submitting: true } } };
/** Change password: 400 `WRONG_PASSWORD`, shown on the current-password field */
export const WrongPassword: Story = { args: { changePassword: { onSubmit: fn(), error: problem(400, 'WRONG_PASSWORD') } } };
/** Change password: 429 `TOO_MANY_REQUESTS` */
export const TooManyAttempts: Story = { args: { changePassword: { onSubmit: fn(), error: problem(429, 'TOO_MANY_REQUESTS', { retryAfterSeconds: 60 }) } } };
export const PasswordChanged: Story = { args: { changePassword: { onSubmit: fn(), success: true } } };
/** Editable profile and picture (`PATCH /users/me`, `PUT`/`DELETE /users/me/avatar`) */
export const Editable: Story = {
  args: {
    user: { ...sampleUser, avatar_file_id: '0193b5c4-7e2a-7c3d-9f10-00000000a001' },
    avatarUrl: sampleAvatarUrl,
    profile: { onSubmit: fn() },
    avatar: { onUpload: fn(), onRemove: fn() }
  }
};
export const ProfileSaved: Story = { args: { profile: { onSubmit: fn(), saved: true }, avatar: { onUpload: fn(), onRemove: fn() } } };
/** Picture: 415 `INVALID_IMAGE` */
export const PictureRejected: Story = { args: { avatar: { onUpload: fn(), onRemove: fn(), error: problem(415, 'INVALID_IMAGE') } } };
export const UploadingPicture: Story = { args: { avatar: { onUpload: fn(), onRemove: fn(), uploading: true } } };
