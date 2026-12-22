import { Alert } from '../../../components/Alert/Alert';
import { Button } from '../../../components/Button/Button';
import type { ApiProblem, Session } from '../apiTypes';
import { PageShell, Section } from '../shared/layout';
import { alertVariantOf, retryText } from '../shared/problems';
import { SessionsTable } from '../shared/SessionsTable';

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
        <SessionsTable caption="Devices signed in to your account" sessions={sessions} onSignOut={onSignOutDevice} onSignOutHere={onSignOutHere} pendingId={pendingId} />
      )}
      {hasMore && onLoadMore && (
        <div>
          <Button label={loading ? 'Loading…' : 'Show more devices'} appearance="outline" variant="secondary" disabled={loading} onClick={onLoadMore} />
        </div>
      )}
    </Section>
  </PageShell>
);
