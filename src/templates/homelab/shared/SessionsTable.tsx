import { Badge } from '../../../components/Badge/Badge';
import { Button } from '../../../components/Button/Button';
import { Table } from '../../../components/Table/Table';
import type { Session } from '../apiTypes';
import { describeDevice, formatDateTime } from './problems';

/** The devices table of `DevicesPage` and of a member's devices on `MemberDetailPage` (internal). */
export const SessionsTable = ({
  sessions,
  caption,
  onSignOut,
  onSignOutHere,
  pendingId
}: {
  sessions: Session[];
  caption: string;
  onSignOut: (id: string) => void;
  /** For the caller's own list: the current session gets "Sign out here" */
  onSignOutHere?: () => void;
  pendingId?: string;
}) => (
  <Table caption={caption} captionPosition="top" stacked="md" align="middle">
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
              {session.current && onSignOutHere ? (
                <Button label="Sign out here" variant="danger" appearance="outline" size="small" disabled={pendingId === session.id} onClick={onSignOutHere} />
              ) : (
                <Button label="Sign out" variant="danger" appearance="outline" size="small" disabled={pendingId === session.id} onClick={() => onSignOut(session.id)} />
              )}
            </td>
          </tr>
        );
      })}
    </tbody>
  </Table>
);
