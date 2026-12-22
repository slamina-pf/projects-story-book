import type { ElementType } from 'react';
import { Alert } from '../../../components/Alert/Alert';
import { Avatar } from '../../../components/Avatar/Avatar';
import { Badge } from '../../../components/Badge/Badge';
import { Button } from '../../../components/Button/Button';
import { Table } from '../../../components/Table/Table';
import { focusRingClasses } from '../../../components/variantStyles';
import type { ApiProblem, User } from '../apiTypes';
import { PageShell, Section } from '../shared/layout';
import { alertVariantOf, formatDate, retryText, roleBadgeVariant, roleLabels } from '../shared/problems';

export interface MembersPageProps {
  /** The family's members, from `GET /users` (every page loaded so far) */
  members: User[];
  /** Link to a member's page (`MemberDetailPage`), e.g. `(id) => '/members/' + id` */
  memberHref: (id: string) => string;
  /** Show the "Add member" button (the caller is an ADMIN) */
  canAddMember?: boolean;
  /** Where "Add member" goes (`AddMemberPage`). Default `/members/new` */
  addMemberHref?: string;
  /** The API returned a `next_cursor`: shows "Show more members" */
  hasMore?: boolean;
  /** Load the next page (`GET /users?cursor=…`) */
  onLoadMore?: () => void;
  /** A page is loading: "Show more members" is disabled */
  loading?: boolean;
  /** The API's error for the last request */
  error?: ApiProblem;
  /** Element or component that renders links, e.g. Next.js `Link` (default `a`) */
  linkAs?: ElementType;
  /** URL of a stored file, for members' pictures, e.g. `(id) => '/files/' + id` */
  avatarUrl?: (fileId: string) => string;
}

const errorMessage = (error: ApiProblem) => {
  if (error.code === 'INVALID_CURSOR') return 'The list changed. Reload the page to see every member.';
  if (error.code === 'TOO_MANY_REQUESTS') return `Too many requests. ${retryText(error.retryAfterSeconds)}`;
  return error.detail ?? 'Something went wrong. Please try again.';
};

/** The family's members (`GET /users`), each linking to their page, with "Add member" for ADMINs. */
export const MembersPage = ({
  members,
  memberHref,
  canAddMember = false,
  addMemberHref = '/members/new',
  hasMore = false,
  onLoadMore,
  loading = false,
  error,
  linkAs: Link = 'a',
  avatarUrl
}: MembersPageProps) => (
  <PageShell title="Family members" description="Everyone in your family who can sign in to the homelab.">
    {error && <Alert variant={alertVariantOf(error)} message={errorMessage(error)} />}
    {canAddMember && (
      <div>
        <Button label="Add member" href={addMemberHref} />
      </div>
    )}
    <Section title="Members">
      {members.length === 0 ? (
        <p className="text-fg-3">{loading ? 'Loading members…' : 'No members yet.'}</p>
      ) : (
        <Table caption="Members of your family" captionPosition="top" stacked="md" align="middle">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Role</th>
              <th scope="col">Status</th>
              <th scope="col">Joined</th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
              <tr key={member.id}>
                <th scope="row" data-cell="Name" className="font-normal">
                  <span className="flex items-center gap-3">
                    <Avatar name={member.display_name} src={member.avatar_file_id && avatarUrl ? avatarUrl(member.avatar_file_id) : undefined} decorative />
                    <Link href={memberHref(member.id)} className={['grid rounded-sm text-link no-underline hover:text-link-hover hover:underline', focusRingClasses].join(' ')}>
                      <span className="font-medium">{member.display_name}</span>
                      <span className="font-mono text-sm text-fg-3">@{member.username}</span>
                    </Link>
                  </span>
                </th>
                <td data-cell="Role">
                  <Badge label={roleLabels[member.role]} variant={roleBadgeVariant[member.role]} appearance="subtle" />
                </td>
                <td data-cell="Status">
                  {member.is_active ? <Badge label="Active" variant="success" appearance="outline" /> : <Badge label="Deactivated" variant="secondary" appearance="outline" />}
                </td>
                <td data-cell="Joined">
                  <time dateTime={member.created_at}>{formatDate(member.created_at)}</time>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
      {hasMore && onLoadMore && (
        <div>
          <Button label={loading ? 'Loading…' : 'Show more members'} appearance="outline" variant="secondary" disabled={loading} onClick={onLoadMore} />
        </div>
      )}
    </Section>
  </PageShell>
);
