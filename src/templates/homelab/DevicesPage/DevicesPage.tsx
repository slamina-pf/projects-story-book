import { Alert } from '../../../components/Alert/Alert';
import { Badge } from '../../../components/Badge/Badge';
import { Button } from '../../../components/Button/Button';
import { Table } from '../../../components/Table/Table';
import type { ApiProblem, Session } from '../apiTypes';
import { PageShell, Section } from '../shared/layout';
import { alertVariantOf, describeDevice, formatDateTime, retryText } from '../shared/problems';

export interface DevicesPageProps {
  /** The user's sessions, from `GET /sessions` (every page loaded so far) */
  sessions: Session[];
  /** Sign out another device: `DELETE /sessions/{id}` */
  onSignOutDevice: (id: string) => void;
  /** Sign out this device: `DELETE /sessions/current` */
  onSignOutHere: () => void;
  /** The API returned a `next_cursor`: shows "Show more devices" */
  hasMore?: boolean;
  /** Load the next page (`GET /sessions?cursor=…`) */
  onLoadMore?: () => void;
  /** A page is loading: "Show more devices" is disabled */
  loading?: boolean;
  /** Id of the session being signed out: its button is disabled */
  pendingId?: string;
  /** The API's error for the last request */
  error?: ApiProblem;
}

const errorMessage = (error: ApiProblem) => {
  if (error.code === 'NOT_FOUND') return 'That device was already signed out.';
  if (error.code === 'TOO_MANY_REQUESTS') return `Too many requests. ${retryText(error.retryAfterSeconds)}`;
  return error.detail ?? 'Something went wrong. Please try again.';
};

/** Devices the user is signed in on (`GET /sessions`), with sign-out per device and for this device. */
export const DevicesPage = ({ sessions, onSignOutDevice, onSignOutHere, hasMore = false, onLoadMore, loading = false, pendingId, error }: DevicesPageProps) => (
  <PageShell title="My devices" description="Where you’re signed in. Sign out any device you don’t recognize.">
    {error && <Alert variant={alertVariantOf(error)} message={errorMessage(error)} />}
    <Section title="Signed-in devices">
      {sessions.length === 0 ? (
        <p className="text-fg-3">{loading ? 'Loading devices…' : 'No signed-in devices.'}</p>
      ) : (
        <Table caption="Devices signed in to your account" captionPosition="top" stacked="md" align="middle">
          <thead>
            <tr>
              <th scope="col">Device</th>
              <th scope="col">Signed in</th>
              <th scope="col">Last active</th>
              <th scope="col">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((session) => {
              const device = describeDevice(session.user_agent);
              return (
                <tr key={session.id}>
                  <th scope="row" data-cell="Device" className="font-normal">
                    <span className="inline-flex flex-wrap items-center gap-2">
                      <span title={session.user_agent ?? undefined}>{device}</span>
                      {session.current && <Badge label="This device" variant="success" appearance="subtle" />}
                    </span>
                  </th>
                  <td data-cell="Signed in">
                    <time dateTime={session.created_at}>{formatDateTime(session.created_at)}</time>
                  </td>
                  <td data-cell="Last active">
                    <time dateTime={session.last_used_at}>{formatDateTime(session.last_used_at)}</time>
                  </td>
                  <td data-cell="Actions">
                    {session.current ? (
                      <Button label="Sign out here" variant="danger" appearance="outline" size="small" disabled={pendingId === session.id} onClick={onSignOutHere} />
                    ) : (
                      <Button
                        label="Sign out"
                        variant="danger"
                        appearance="outline"
                        size="small"
                        disabled={pendingId === session.id}
                        onClick={() => onSignOutDevice(session.id)}
                      />
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}
      {hasMore && onLoadMore && (
        <div>
          <Button label={loading ? 'Loading…' : 'Show more devices'} appearance="outline" variant="secondary" disabled={loading} onClick={onLoadMore} />
        </div>
      )}
    </Section>
  </PageShell>
);
