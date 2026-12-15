import { Alert } from '../../../components/Alert/Alert';
import { Badge } from '../../../components/Badge/Badge';
import type { ApiProblem, User } from '../apiTypes';
import { PageShell, Section } from '../shared/layout';
import { formatDate, roleBadgeVariant, roleLabels } from '../shared/problems';

export interface MemberDetailPageProps {
  /** The member, from `GET /users/{id}`; leave it out while loading or when `error` is set */
  member?: User;
  /** The API's error (404 when the member doesn't exist or is in another family) */
  error?: ApiProblem;
}

const errorMessage = (error: ApiProblem) =>
  error.code === 'NOT_FOUND' ? 'This member doesn’t exist or isn’t in your family.' : (error.detail ?? 'Something went wrong. Please try again.');

/** One family member's details (`GET /users/{id}`), with loading and not-found states. */
export const MemberDetailPage = ({ member, error }: MemberDetailPageProps) => {
  if (error) {
    return (
      <PageShell title="Family member">
        <Alert variant="danger" message={errorMessage(error)} />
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
  return (
    <PageShell title={member.display_name} description={<span className="font-mono">@{member.username}</span>}>
      <Section title="Details">
        <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[auto_1fr]">
          <dt className="text-fg-3">Role</dt>
          <dd>
            <Badge label={roleLabels[member.role]} variant={roleBadgeVariant[member.role]} appearance="subtle" />
          </dd>
          <dt className="text-fg-3">Status</dt>
          <dd>
            {member.is_active ? (
              <Badge label="Active" variant="success" appearance="outline" />
            ) : (
              <Badge label="Deactivated" variant="secondary" appearance="outline" />
            )}
          </dd>
          <dt className="text-fg-3">Joined</dt>
          <dd>
            <time dateTime={member.created_at}>{formatDate(member.created_at)}</time>
          </dd>
        </dl>
      </Section>
    </PageShell>
  );
};
