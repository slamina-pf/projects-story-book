import { Badge } from '../../../components/Badge/Badge';
import { ChangePasswordForm, type ChangePasswordProps } from './ChangePasswordForm';
import type { ProfileUpdate, User } from '../apiTypes';
import { AvatarField, type AvatarActions } from '../shared/AvatarField';
import { PageShell, Section } from '../shared/layout';
import { formatCalendarDate, formatDate, roleBadgeVariant, roleLabels } from '../shared/problems';
import { ProfileForm, type ProfileFormActions } from '../shared/ProfileForm';

export interface ProfilePageProps {
  /** The signed-in user, from `GET /users/me` */
  user: User;
  /** Props for the change-password form (its `onSubmit`, `submitting`, `error`, `success`) */
  changePassword: ChangePasswordProps;
  /** Editing name, calendar colour and birthday (`PATCH /users/me`); read-only without it */
  profile?: ProfileFormActions<ProfileUpdate>;
  /** Changing the profile picture (`PUT`/`DELETE /users/me/avatar`); no picture section without it */
  avatar?: AvatarActions;
  /** URL of a stored file, for the picture, e.g. `(id) => '/files/' + id` */
  avatarUrl?: (fileId: string) => string;
}

/** The signed-in user's profile (`GET /users/me`): picture, editable details and the change-password form. */
export const ProfilePage = ({ user, changePassword, profile, avatar, avatarUrl }: ProfilePageProps) => (
  <PageShell title="My profile">
    <Section title="Account">
      <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[auto_1fr]">
        <dt className="text-fg-3">Name</dt>
        <dd className="font-medium">{user.display_name}</dd>
        <dt className="text-fg-3">Username</dt>
        <dd className="font-mono">{user.username}</dd>
        <dt className="text-fg-3">Role</dt>
        <dd>
          <Badge label={roleLabels[user.role]} variant={roleBadgeVariant[user.role]} appearance="subtle" />
        </dd>
        {!profile && user.birth_date && (
          <>
            <dt className="text-fg-3">Birthday</dt>
            <dd>{formatCalendarDate(user.birth_date)}</dd>
          </>
        )}
        <dt className="text-fg-3">Member since</dt>
        <dd>
          <time dateTime={user.created_at}>{formatDate(user.created_at)}</time>
        </dd>
      </dl>
    </Section>
    {avatar && (
      <Section title="Picture" description="Your family sees it next to your name.">
        <AvatarField name={user.display_name} fileId={user.avatar_file_id} avatarUrl={avatarUrl} actions={avatar} />
      </Section>
    )}
    {profile && (
      <Section title="Profile">
        <ProfileForm user={user} actions={profile} />
      </Section>
    )}
    <Section title="Change password" description="Changing it signs you out on your other devices.">
      <ChangePasswordForm {...changePassword} />
    </Section>
  </PageShell>
);
