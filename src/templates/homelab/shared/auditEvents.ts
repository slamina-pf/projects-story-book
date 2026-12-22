import type { AuditEvent, AuditEventType } from '../apiTypes';
import { roleLabels } from './problems';

// Labels and descriptions of security events (internal to AuditLogPage).

type Tone = 'danger' | 'warning' | 'success' | 'secondary' | 'info';

export const eventInfo: Record<AuditEventType, { label: string; tone: Tone }> = {
  LOGIN_SUCCEEDED: { label: 'Signed in', tone: 'success' },
  LOGIN_FAILED: { label: 'Sign-in failed', tone: 'danger' },
  LOGIN_RATE_LIMITED: { label: 'Sign-in blocked (too many attempts)', tone: 'danger' },
  SIGNED_OUT: { label: 'Signed out', tone: 'secondary' },
  SESSION_REVOKED: { label: 'Device signed out', tone: 'secondary' },
  ALL_SESSIONS_REVOKED: { label: 'Signed out everywhere', tone: 'warning' },
  PASSWORD_CHANGED: { label: 'Password changed', tone: 'info' },
  PASSWORD_RESET: { label: 'Password reset', tone: 'warning' },
  MEMBER_CREATED: { label: 'Member added', tone: 'info' },
  MEMBER_UPDATED: { label: 'Member changed', tone: 'info' },
  MEMBER_DEACTIVATED: { label: 'Member deactivated', tone: 'warning' },
  MEMBER_REACTIVATED: { label: 'Member reactivated', tone: 'info' },
  AVATAR_CHANGED: { label: 'Picture changed', tone: 'secondary' }
};

export const eventTypes = Object.keys(eventInfo) as AuditEventType[];

const fieldLabels: Record<string, string> = { display_name: 'Name', role: 'Role', calendar_color: 'Calendar colour', birth_date: 'Birthday' };
const reasons: Record<string, string> = { WRONG_PASSWORD: 'Wrong password', DEACTIVATED: 'Account deactivated' };

const valueText = (field: string, value: unknown) => {
  if (value === null || value === undefined || value === '') return '(none)';
  if (field === 'role' && typeof value === 'string' && value in roleLabels) return roleLabels[value as keyof typeof roleLabels];
  return String(value);
};

/** A short sentence for an event's `details`: "Role: Adult → Admin", "Wrong password", "3 devices". */
export const describeDetails = (event: AuditEvent): string => {
  const d = event.details;
  const parts: string[] = [];
  if (typeof d.reason === 'string') parts.push(reasons[d.reason] ?? d.reason);
  if (typeof d.count === 'number') parts.push(`${d.count} ${d.count === 1 ? 'device' : 'devices'}`);
  if (d.removed === true) parts.push('Removed');
  if (d.was_required === true) parts.push('Replaced a temporary password');
  if (event.type === 'MEMBER_CREATED' && typeof d.role === 'string') parts.push(`As ${valueText('role', d.role)}`);
  if (d.via === 'cli') parts.push('From the server command line');
  for (const [field, change] of Object.entries(d)) {
    if (change && typeof change === 'object' && 'from' in change && 'to' in change) {
      const { from, to } = change as { from: unknown; to: unknown };
      parts.push(`${fieldLabels[field] ?? field}: ${valueText(field, from)} → ${valueText(field, to)}`);
    }
  }
  return parts.join(' · ');
};
