import type { ElementType } from 'react';
import { Alert } from '../../../components/Alert/Alert';
import { Avatar } from '../../../components/Avatar/Avatar';
import { Badge } from '../../../components/Badge/Badge';
import { Button } from '../../../components/Button/Button';
import { focusRingClasses } from '../../../components/variantStyles';
import type { ApiProblem, MemberUpdate, Permission, Session, User } from '../apiTypes';
import { AvatarField, type AvatarActions } from '../shared/AvatarField';
import { ConfirmAction } from '../shared/ConfirmAction';
import { PageShell, Section } from '../shared/layout';
import { alertVariantOf, can, formatCalendarDate, formatDate, retryText, roleBadgeVariant, roleLabels } from '../shared/problems';
import { ProfileForm, type ProfileFormActions } from '../shared/ProfileForm';
import { ResetPasswordForm, type ResetPasswordActions } from '../shared/ResetPasswordForm';
import { SessionsTable } from '../shared/SessionsTable';

/** Deactivating and reactivating a member: `POST /users/{id}:deactivate` / `:reactivate` (ADMINs). */
export interface MemberStatusActions {
  /** Deactivate: they're signed out everywhere and can't sign in. Asked for confirmation first */
  onDeactivate: () => void;
  /** Reactivate: they can sign in again */
  onReactivate: () => void;
  /** Either request is in flight */
  pending?: boolean;
  /** The API's error for the last attempt (409 `LAST_ADMIN`…) */
  error?: ApiProblem;
}

/** A member's devices: `GET`/`DELETE /users/{id}/sessions` (`sessions.manage`). */
export interface MemberSessionsActions {
  /** The member's sessions (every page loaded so far) */
  sessions: Session[];
  /** Sign the member out of one device: `DELETE /users/{id}/sessions/{session_id}` */
  onSignOut: (sessionId: string) => void;
  /** Sign the member out everywhere: `DELETE /users/{id}/sessions`. Asked for confirmation first */
  onSignOutEverywhere: () => void;
  /** The API returned a `next_cursor`: shows "Show more devices" */
  hasMore?: boolean;
  /** Load the next page */
  onLoadMore?: () => void;
  /** A page is loading */
  loading?: boolean;
  /** Id of the session being signed out */
  pendingId?: string;
  /** "Sign out everywhere" is in flight */
  signingOutEverywhere?: boolean;
  /** The API's error for the last request */
  error?: ApiProblem;
}

export interface MemberDetailPageProps {
  /** The member, from `GET /users/{id}`; leave it out while loading or when `error` is set */
  member?: User;
  /** The API's error (404 when the member doesn't exist or is in another family) */
  error?: ApiProblem;
  /** Where "All members" goes (`MembersPage`); no back link when left out */
  backHref?: string;
  /** Element or component that renders links, e.g. Next.js `Link` (default `a`) */
  linkAs?: ElementType;
  /** URL of a stored file, for the picture, e.g. `(id) => '/files/' + id` */
  avatarUrl?: (fileId: string) => string;
  /**
   * The signed-in user's permissions (`GET /users/me`). The admin sections below only show
   * with `users.write` (edit, picture, status, password) or `sessions.manage` (devices).
   */
  permissions?: Permission[];
  /** The member is the signed-in user: hides what the API refuses for yourself (role, deactivate, reset) */
  isSelf?: boolean;
  /** Editing name, role, colour and birthday: `PATCH /users/{id}` */
  edit?: ProfileFormActions<MemberUpdate>;
  /** Changing the member's picture: `PUT`/`DELETE /users/{id}/avatar` */
  avatar?: AvatarActions;
  /** Deactivating and reactivating */
  status?: MemberStatusActions;
  /** Resetting the password to a temporary one */
  resetPassword?: ResetPasswordActions;
  /** The member's devices */
  sessions?: MemberSessionsActions;
}

const errorMessage = (error: ApiProblem) => {
  if (error.code === 'NOT_FOUND') return 'This member doesn’t exist or isn’t in your family.';
  if (error.code === 'LAST_ADMIN') return 'The family needs at least one active admin. Make someone else an admin first.';
  if (error.code === 'CANNOT_CHANGE_SELF') return 'You can’t do that to your own account.';
  if (error.code === 'FORBIDDEN') return 'Only a family admin can do that.';
  if (error.code === 'TOO_MANY_REQUESTS') return `Too many requests. ${retryText(error.retryAfterSeconds)}`;
  return error.detail ?? 'Something went wrong. Please try again.';
};

/** One family member's details (`GET /users/{id}`), plus the admin's tools to manage them. */
export const MemberDetailPage = ({
  member,
  error,
  backHref,
  linkAs: Link = 'a',
  avatarUrl,
  permissions,
  isSelf = false,
  edit,
  avatar,
  status,
  resetPassword,
  sessions
}: MemberDetailPageProps) => {
  const back = backHref && (
    <p>
      <Link href={backHref} className={['rounded-sm text-link hover:text-link-hover', focusRingClasses].join(' ')}>
        ← All members
      </Link>
    </p>
  );
  if (error) {
    return (
      <PageShell title="Family member">
        {back}
        <Alert variant={alertVariantOf(error)} message={errorMessage(error)} />
      </PageShell>
    );
  }
  if (!member) {
    return (
      <PageShell title="Family member">
        <p className="text-fg-3" role="status">
          Loading member…
        </p>
      </PageShell>
    );
  }

  const admin = can(permissions, 'users.write');
  const manageSessions = can(permissions, 'sessions.manage');
  const name = member.display_name;

  return (
    <PageShell
      title={
        <span className="flex items-center gap-4">
          <Avatar name={name} src={member.avatar_file_id && avatarUrl ? avatarUrl(member.avatar_file_id) : undefined} size="large" decorative />
          {name}
        </span>
      }
      description={<span className="font-mono">@{member.username}</span>}
    >
      {back}
      <Section title="Details">
        <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[auto_1fr]">
          <dt className="text-fg-3">Role</dt>
          <dd>
            <Badge label={roleLabels[member.role]} variant={roleBadgeVariant[member.role]} appearance="subtle" />
          </dd>
          <dt className="text-fg-3">Status</dt>
          <dd className="flex flex-wrap gap-2">
            {member.is_active ? <Badge label="Active" variant="success" appearance="outline" /> : <Badge label="Deactivated" variant="secondary" appearance="outline" />}
            {member.must_change_password && <Badge label="Must choose a new password" variant="warning" appearance="outline" />}
          </dd>
          <dt className="text-fg-3">Calendar colour</dt>
          <dd className="flex items-center gap-2">
            {/* The member's own colour (any hex), so it can't be a Tailwind class. */}
            <span aria-hidden="true" className="size-4 rounded-full border border-border" style={{ backgroundColor: member.calendar_color }} />
            <span className="font-mono text-sm">{member.calendar_color}</span>
          </dd>
          {member.birth_date && (
            <>
              <dt className="text-fg-3">Birthday</dt>
              <dd>{formatCalendarDate(member.birth_date)}</dd>
            </>
          )}
          <dt className="text-fg-3">Joined</dt>
          <dd>
            <time dateTime={member.created_at}>{formatDate(member.created_at)}</time>
          </dd>
        </dl>
      </Section>

      {admin && edit && (
        <Section title="Edit member">
          <ProfileForm user={member} actions={edit} withRole roleLocked={isSelf} />
        </Section>
      )}

      {admin && avatar && (
        <Section title="Picture" description="The family sees it next to their name.">
          <AvatarField name={name} fileId={member.avatar_file_id} avatarUrl={avatarUrl} actions={avatar} />
        </Section>
      )}

      {manageSessions && sessions && (
        <Section title="Devices" description={`Where ${name} is signed in.`}>
          {sessions.error && <Alert variant={alertVariantOf(sessions.error)} message={sessions.error.code === 'NOT_FOUND' ? 'That device was already signed out.' : errorMessage(sessions.error)} />}
          {sessions.sessions.length === 0 ? (
            <p className="text-fg-3">{sessions.loading ? 'Loading devices…' : `${name} isn’t signed in anywhere.`}</p>
          ) : (
            <SessionsTable caption={`Devices ${name} is signed in on`} sessions={sessions.sessions} onSignOut={sessions.onSignOut} pendingId={sessions.pendingId} />
          )}
          <div className="flex flex-wrap items-start gap-2">
            {sessions.hasMore && sessions.onLoadMore && (
              <Button label={sessions.loading ? 'Loading…' : 'Show more devices'} appearance="outline" variant="secondary" disabled={sessions.loading} onClick={sessions.onLoadMore} />
            )}
            {sessions.sessions.length > 0 && (
              <ConfirmAction
                label="Sign out everywhere"
                confirmLabel="Yes, sign out everywhere"
                pendingLabel="Signing out…"
                message={`${name} will be signed out on every device and has to sign in again.`}
                pending={sessions.signingOutEverywhere}
                onConfirm={sessions.onSignOutEverywhere}
              />
            )}
          </div>
        </Section>
      )}

      {admin && resetPassword && !isSelf && (
        <Section title="Reset password" description={`Set a temporary password. ${name} is signed out everywhere and must choose a new one at next sign-in.`}>
          <ResetPasswordForm name={name} actions={resetPassword} />
        </Section>
      )}

      {admin && status && !isSelf && (
        <Section
          title={member.is_active ? 'Deactivate member' : 'Reactivate member'}
          description={member.is_active ? `${name} is signed out everywhere and can’t sign in until reactivated. Nothing is deleted.` : `${name} can sign in again with their current password.`}
        >
          {status.error && <Alert variant={alertVariantOf(status.error)} message={errorMessage(status.error)} />}
          <div>
            {member.is_active ? (
              <ConfirmAction
                label="Deactivate"
                confirmLabel={`Yes, deactivate ${name}`}
                pendingLabel="Deactivating…"
                message={`Deactivate ${name}? They’ll be signed out right away.`}
                pending={status.pending}
                onConfirm={status.onDeactivate}
              />
            ) : (
              <Button label={status.pending ? 'Reactivating…' : 'Reactivate'} variant="success" appearance="outline" disabled={status.pending} onClick={status.onReactivate} />
            )}
          </div>
        </Section>
      )}
    </PageShell>
  );
};
