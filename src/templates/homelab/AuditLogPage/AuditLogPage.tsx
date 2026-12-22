import { Alert } from '../../../components/Alert/Alert';
import { Badge } from '../../../components/Badge/Badge';
import { Button } from '../../../components/Button/Button';
import { FormField } from '../../../components/FormField/FormField';
import { Select } from '../../../components/Select/Select';
import { Table } from '../../../components/Table/Table';
import type { ApiProblem, AuditEvent, AuditEventFilters, AuditEventType, User } from '../apiTypes';
import { PageShell, Section } from '../shared/layout';
import { describeDetails, eventInfo, eventTypes } from '../shared/auditEvents';
import { alertVariantOf, describeDevice, formatDateTime, retryText } from '../shared/problems';

export interface AuditLogPageProps {
  /** Events from `GET /audit-events`, newest first (every page loaded so far) */
  events: AuditEvent[];
  /** The family's members (`GET /users`), to show names instead of ids */
  members: User[];
  /** The filters in use (the query of the request) */
  filters?: AuditEventFilters;
  /** The user changed a filter: reload from the first page with these */
  onFiltersChange: (filters: AuditEventFilters) => void;
  /** The API returned a `next_cursor`: shows "Show older events" */
  hasMore?: boolean;
  /** Load the next page (`GET /audit-events?cursor=…`) */
  onLoadMore?: () => void;
  /** A page is loading */
  loading?: boolean;
  /** The API's error for the last request (403 without `audit.read`, 400 `INVALID_CURSOR`…) */
  error?: ApiProblem;
}

const errorMessage = (error: ApiProblem) => {
  if (error.code === 'FORBIDDEN') return 'Only a family admin can see the security log.';
  if (error.code === 'INVALID_CURSOR') return 'The log changed. Reload the page to see every event.';
  if (error.code === 'TOO_MANY_REQUESTS') return `Too many requests. ${retryText(error.retryAfterSeconds)}`;
  return error.detail ?? 'Something went wrong. Please try again.';
};

/** The family's security log (`GET /audit-events`, ADMINs): sign-ins, password and member changes. */
export const AuditLogPage = ({ events, members, filters = {}, onFiltersChange, hasMore = false, onLoadMore, loading = false, error }: AuditLogPageProps) => {
  const names = new Map(members.map((m) => [m.id, m.display_name]));
  const nameOf = (id: string | null, none: string) => (id === null ? none : (names.get(id) ?? 'Former member'));
  const filtered = Boolean(filters.type || filters.subject_user_id);

  return (
    <PageShell title="Security log" description="Sign-ins, sign-outs, password and member changes in your family. Kept for a year.">
      {error && <Alert variant={alertVariantOf(error)} message={errorMessage(error)} />}
      <Section title="Filters">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Event">
            <Select name="type" value={filters.type ?? ''} onChange={(e) => onFiltersChange({ ...filters, type: (e.target.value || undefined) as AuditEventType | undefined })}>
              <option value="">All events</option>
              {eventTypes.map((type) => (
                <option key={type} value={type}>
                  {eventInfo[type].label}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Member">
            <Select name="subject_user_id" value={filters.subject_user_id ?? ''} onChange={(e) => onFiltersChange({ ...filters, subject_user_id: e.target.value || undefined })}>
              <option value="">Everyone</option>
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.display_name}
                </option>
              ))}
            </Select>
          </FormField>
        </div>
      </Section>
      <Section title="Events">
        {events.length === 0 ? (
          <p className="text-fg-3">{loading ? 'Loading events…' : filtered ? 'No events match these filters.' : 'No events yet.'}</p>
        ) : (
          <Table caption="Security events, newest first" captionPosition="top" stacked="lg" align="middle" size="small">
            <thead>
              <tr>
                <th scope="col">When</th>
                <th scope="col">Event</th>
                <th scope="col">Member</th>
                <th scope="col">By</th>
                <th scope="col">Device</th>
                <th scope="col">Details</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => {
                const info = eventInfo[event.type as AuditEventType] ?? { label: event.type, tone: 'secondary' as const };
                return (
                  <tr key={event.id}>
                    <td data-cell="When">
                      <time dateTime={event.created_at}>{formatDateTime(event.created_at)}</time>
                    </td>
                    <th scope="row" data-cell="Event" className="font-normal">
                      <Badge label={info.label} variant={info.tone} appearance="subtle" />
                    </th>
                    <td data-cell="Member">{nameOf(event.subject_user_id, '—')}</td>
                    <td data-cell="By">{event.actor_id === null && event.ip === null ? 'Server command line' : nameOf(event.actor_id, '—')}</td>
                    <td data-cell="Device">
                      {event.user_agent || event.ip ? (
                        <span className="grid">
                          <span title={event.user_agent ?? undefined}>{describeDevice(event.user_agent)}</span>
                          {event.ip && <span className="font-mono text-sm text-fg-3">{event.ip}</span>}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td data-cell="Details">{describeDetails(event) || '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        )}
        {hasMore && onLoadMore && (
          <div>
            <Button label={loading ? 'Loading…' : 'Show older events'} appearance="outline" variant="secondary" disabled={loading} onClick={onLoadMore} />
          </div>
        )}
      </Section>
    </PageShell>
  );
};
