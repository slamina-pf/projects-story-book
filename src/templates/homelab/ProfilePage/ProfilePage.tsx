import { Badge } from '../../../components/Badge/Badge';
import { ChangePasswordForm, type ChangePasswordFormProps } from '../ChangePasswordForm/ChangePasswordForm';
import type { User } from '../apiTypes';
import { PageShell, Section } from '../shared/layout';
import { formatDate, roleBadgeVariant, roleLabels } from '../shared/problems';

export interface ProfilePageProps {
  /** The signed-in user, from `GET /users/me` */
  user: User;
  /** Props for the change-password form (its `onSubmit`, `submitting`, `error`, `success`) */
  changePassword: ChangePasswordFormProps;
}

/** The signed-in user's profile (`GET /users/me`) and the change-password form. */
export const ProfilePage = ({ user, changePassword }: ProfilePageProps) => (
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
        <dt className="text-fg-3">Member since</dt>
        <dd>
          <time dateTime={user.created_at}>{formatDate(user.created_at)}</time>
        </dd>
      </dl>
    </Section>
    <Section title="Change password" description="Changing it signs you out on your other devices.">
      <ChangePasswordForm {...changePassword} />
    </Section>
  </PageShell>
);
