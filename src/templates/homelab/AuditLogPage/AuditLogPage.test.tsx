import { render } from 'vitest-browser-react';
import { describe, expect, test, vi } from 'vitest';
import type { AuditEvent } from '../apiTypes';
import { problem, sampleAuditEvents, sampleMembers } from '../shared/fixtures';
import { describeDetails } from '../shared/auditEvents';
import { AuditLogPage, type AuditLogPageProps } from './AuditLogPage';

const renderPage = (props: Partial<AuditLogPageProps> = {}) =>
  render(<AuditLogPage events={sampleAuditEvents} members={sampleMembers} onFiltersChange={vi.fn()} {...props} />);

const event = (overrides: Partial<AuditEvent>): AuditEvent => ({ ...sampleAuditEvents[0], details: {}, ...overrides });

describe('AuditLogPage', () => {
  test('lists one row per event with a readable label', async () => {
    const screen = await renderPage();
    await expect.element(screen.getByRole('table', { name: 'Security events, newest first' })).toBeInTheDocument();
    expect(screen.getByRole('row').elements()).toHaveLength(sampleAuditEvents.length + 1);
    await expect.element(screen.getByRole('table').getByText('Sign-in blocked (too many attempts)')).toBeInTheDocument();
  });

  test('names members and actors, and the command line', async () => {
    const screen = await renderPage({ events: [sampleAuditEvents[0], sampleAuditEvents.at(-1)!] });
    const rows = screen.getByRole('row').elements();
    expect(rows[1].textContent).toContain('Sofía');
    expect(rows[1].textContent).toContain('Mamá');
    expect(rows[2].textContent).toContain('Server command line');
  });

  test('shows the device and IP', async () => {
    const screen = await renderPage({ events: [sampleAuditEvents[1]] });
    await expect.element(screen.getByText('Safari on iPhone')).toBeInTheDocument();
    await expect.element(screen.getByText('100.64.0.7')).toBeInTheDocument();
  });

  test('calls a member it doesn’t know a former member', async () => {
    const screen = await renderPage({ events: [event({ subject_user_id: 'gone' })] });
    await expect.element(screen.getByText('Former member')).toBeInTheDocument();
  });

  test('shows an unknown event type by its name', async () => {
    const screen = await renderPage({ events: [event({ type: 'SOMETHING_NEW' })] });
    await expect.element(screen.getByText('SOMETHING_NEW')).toBeInTheDocument();
  });

  test.each<[Partial<AuditEvent>, string]>([
    [{ type: 'LOGIN_FAILED', details: { reason: 'WRONG_PASSWORD' } }, 'Wrong password'],
    [{ type: 'LOGIN_FAILED', details: { reason: 'DEACTIVATED' } }, 'Account deactivated'],
    [{ type: 'ALL_SESSIONS_REVOKED', details: { count: 1 } }, '1 device'],
    [{ type: 'ALL_SESSIONS_REVOKED', details: { count: 3 } }, '3 devices'],
    [{ type: 'AVATAR_CHANGED', details: { removed: true } }, 'Removed'],
    [{ type: 'PASSWORD_CHANGED', details: { was_required: true } }, 'Replaced a temporary password'],
    [{ type: 'MEMBER_CREATED', details: { role: 'CHILD', via: 'api' } }, 'As Child'],
    [{ type: 'MEMBER_CREATED', details: { role: 'ADMIN', via: 'cli' } }, 'As Admin · From the server command line'],
    [{ type: 'MEMBER_UPDATED', details: { role: { from: 'ADULT', to: 'ADMIN' }, birth_date: { from: null, to: '2015-04-23' } } }, 'Role: Adult → Admin · Birthday: (none) → 2015-04-23'],
    [{ type: 'SIGNED_OUT', details: {} }, '']
  ])('describes details %o as %j', (overrides, text) => {
    expect(describeDetails(event(overrides))).toBe(text);
  });

  test('changes the event filter', async () => {
    const onFiltersChange = vi.fn();
    const screen = await renderPage({ onFiltersChange, filters: { subject_user_id: sampleMembers[1].id } });
    await screen.getByRole('combobox', { name: 'Event' }).selectOptions('PASSWORD_RESET');
    expect(onFiltersChange).toHaveBeenCalledExactlyOnceWith({ subject_user_id: sampleMembers[1].id, type: 'PASSWORD_RESET' });
  });

  test('changes and clears the member filter', async () => {
    const onFiltersChange = vi.fn();
    const screen = await renderPage({ onFiltersChange, filters: { type: 'LOGIN_FAILED', subject_user_id: sampleMembers[1].id } });
    await expect.element(screen.getByRole('combobox', { name: 'Member' })).toHaveValue(sampleMembers[1].id);
    await screen.getByRole('combobox', { name: 'Member' }).selectOptions('');
    expect(onFiltersChange).toHaveBeenCalledExactlyOnceWith({ type: 'LOGIN_FAILED', subject_user_id: undefined });
  });

  test.each<[Partial<AuditLogPageProps>, string]>([
    [{ events: [] }, 'No events yet.'],
    [{ events: [], filters: { type: 'PASSWORD_RESET' } }, 'No events match these filters.'],
    [{ events: [], loading: true }, 'Loading events…']
  ])('empty state %o', async (props, text) => {
    const screen = await renderPage(props);
    await expect.element(screen.getByText(text)).toBeInTheDocument();
  });

  test('loads older events', async () => {
    const onLoadMore = vi.fn();
    const screen = await renderPage({ hasMore: true, onLoadMore });
    await screen.getByRole('button', { name: 'Show older events' }).click();
    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });

  test('disables loading more while loading', async () => {
    const screen = await renderPage({ hasMore: true, onLoadMore: vi.fn(), loading: true });
    await expect.element(screen.getByRole('button', { name: 'Loading…' })).toBeDisabled();
  });

  test.each([
    [problem(403, 'FORBIDDEN'), 'Only a family admin can see the security log.'],
    [problem(400, 'INVALID_CURSOR'), 'The log changed. Reload the page to see every event.'],
    [problem(500, 'INTERNAL_ERROR', { detail: 'Unexpected error.' }), 'Unexpected error.']
  ])('shows %o as an alert', async (error, text) => {
    const screen = await renderPage({ error });
    await expect.element(screen.getByRole('alert')).toHaveTextContent(text);
  });
});
