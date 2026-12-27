// Sample API data for the homelab templates' stories and tests (shaped like real API responses).
import type { ApiProblem, AuditEvent, Me, Session, ShoppingItem, ShoppingList, User } from '../apiTypes';

export const sampleUser: User = {
  id: '0193b5c4-7e2a-7c3d-9f10-2b4c6d8e0a1f',
  username: 'sofia',
  display_name: 'Sofía',
  role: 'ADULT',
  family_id: '0193b5c4-7e2a-7c3d-9f10-000000000001',
  is_active: true,
  must_change_password: false,
  calendar_color: '#C2185B',
  birth_date: '1990-04-23',
  avatar_file_id: null,
  created_at: '2026-12-10T15:04:05Z'
};

export const sampleSessions: Session[] = [
  {
    id: '0193b5c4-0000-7000-8000-000000000001',
    created_at: '2026-12-10T15:04:05Z',
    last_used_at: '2026-12-14T09:30:00Z',
    expires_at: '2027-01-13T09:30:00Z',
    user_agent: 'Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0',
    current: true
  },
  {
    id: '0193b5c4-0000-7000-8000-000000000002',
    created_at: '2026-12-01T20:11:00Z',
    last_used_at: '2026-12-13T21:45:00Z',
    expires_at: '2027-01-12T21:45:00Z',
    user_agent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
    current: false
  },
  {
    id: '0193b5c4-0000-7000-8000-000000000003',
    created_at: '2026-11-20T08:00:00Z',
    last_used_at: '2026-11-21T08:00:00Z',
    expires_at: '2026-12-21T08:00:00Z',
    user_agent: 'PostmanRuntime/7.43.0',
    current: false
  }
];

export const problem = (status: number, code: string, extra: Partial<ApiProblem> = {}): ApiProblem => ({ status, code, ...extra });

export const sampleAdmin: User = {
  ...sampleUser,
  id: '0193b5c4-7e2a-7c3d-9f10-2b4c6d8e0a10',
  username: 'mama',
  display_name: 'Mamá',
  role: 'ADMIN',
  calendar_color: '#4F7CAC',
  birth_date: null,
  created_at: '2026-12-01T09:00:00Z'
};

/** Every permission, as `GET /users/me` returns them for an ADMIN. */
export const adminPermissions = [
  'audit.read',
  'calendar.read',
  'calendar.write',
  'chores.approve',
  'chores.complete',
  'chores.read',
  'chores.write',
  'finances.read',
  'finances.write',
  'sessions.manage',
  'shopping.read',
  'shopping.write',
  'users.write'
];

export const sampleMe: Me = { ...sampleAdmin, permissions: adminPermissions };

export const sampleAdultMe: Me = {
  ...sampleUser,
  permissions: ['calendar.read', 'calendar.write', 'chores.approve', 'chores.complete', 'chores.read', 'chores.write', 'finances.read', 'finances.write', 'shopping.read', 'shopping.write']
};

/** A self-contained avatar picture for stories and tests (an SVG data URL, no network). */
export const sampleAvatarUrl = (fileId: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" data-file="${fileId}"><rect width="64" height="64" fill="#6A1B9A"/><circle cx="32" cy="26" r="12" fill="#F3E5F5"/><path d="M10 60a22 22 0 0 1 44 0z" fill="#F3E5F5"/></svg>`
  )}`;

export const sampleMembers: User[] = [
  sampleAdmin,
  sampleUser,
  { ...sampleUser, id: '0193b5c4-7e2a-7c3d-9f10-2b4c6d8e0a20', username: 'leo', display_name: 'Leo', role: 'CHILD', calendar_color: '#2E7D32', birth_date: '2015-08-02', avatar_file_id: '0193b5c4-7e2a-7c3d-9f10-00000000a001', must_change_password: true, created_at: '2026-12-11T17:30:00Z' },
  { ...sampleUser, id: '0193b5c4-7e2a-7c3d-9f10-2b4c6d8e0a30', username: 'abuela', display_name: 'Abuela', role: 'GUEST', is_active: false, calendar_color: '#EF6C00', birth_date: null, created_at: '2026-12-12T10:00:00Z' }
];

const ua = sampleSessions[0].user_agent;

/** One of each kind of event, newest first, between the sample members. */
export const sampleAuditEvents: AuditEvent[] = [
  { id: 'e13', created_at: '2026-12-21T18:40:00Z', type: 'MEMBER_UPDATED', actor_id: sampleAdmin.id, subject_user_id: sampleUser.id, ip: '100.64.0.2', user_agent: ua, details: { role: { from: 'ADULT', to: 'ADMIN' }, display_name: { from: 'Sofi', to: 'Sofía' } } },
  { id: 'e12', created_at: '2026-12-21T18:30:00Z', type: 'LOGIN_FAILED', actor_id: null, subject_user_id: sampleMembers[2].id, ip: '100.64.0.7', user_agent: sampleSessions[1].user_agent, details: { reason: 'WRONG_PASSWORD' } },
  { id: 'e11', created_at: '2026-12-21T18:20:00Z', type: 'LOGIN_RATE_LIMITED', actor_id: null, subject_user_id: sampleMembers[2].id, ip: '100.64.0.7', user_agent: sampleSessions[1].user_agent, details: {} },
  { id: 'e10', created_at: '2026-12-21T17:00:00Z', type: 'PASSWORD_RESET', actor_id: sampleAdmin.id, subject_user_id: sampleMembers[2].id, ip: '100.64.0.2', user_agent: ua, details: {} },
  { id: 'e09', created_at: '2026-12-21T16:00:00Z', type: 'ALL_SESSIONS_REVOKED', actor_id: sampleAdmin.id, subject_user_id: sampleMembers[2].id, ip: '100.64.0.2', user_agent: ua, details: { count: 3 } },
  { id: 'e08', created_at: '2026-12-21T15:00:00Z', type: 'MEMBER_DEACTIVATED', actor_id: sampleAdmin.id, subject_user_id: sampleMembers[3].id, ip: '100.64.0.2', user_agent: ua, details: {} },
  { id: 'e07', created_at: '2026-12-21T14:00:00Z', type: 'AVATAR_CHANGED', actor_id: sampleUser.id, subject_user_id: sampleUser.id, ip: '100.64.0.3', user_agent: ua, details: { removed: true } },
  { id: 'e06', created_at: '2026-12-21T13:00:00Z', type: 'PASSWORD_CHANGED', actor_id: sampleUser.id, subject_user_id: sampleUser.id, ip: '100.64.0.3', user_agent: ua, details: { was_required: true } },
  { id: 'e05', created_at: '2026-12-21T12:00:00Z', type: 'SESSION_REVOKED', actor_id: sampleUser.id, subject_user_id: sampleUser.id, ip: '100.64.0.3', user_agent: ua, details: { session_id: sampleSessions[2].id } },
  { id: 'e04', created_at: '2026-12-21T11:00:00Z', type: 'SIGNED_OUT', actor_id: sampleUser.id, subject_user_id: sampleUser.id, ip: '100.64.0.3', user_agent: ua, details: {} },
  { id: 'e03', created_at: '2026-12-21T10:00:00Z', type: 'LOGIN_SUCCEEDED', actor_id: sampleUser.id, subject_user_id: sampleUser.id, ip: '100.64.0.3', user_agent: ua, details: {} },
  { id: 'e02', created_at: '2026-12-20T10:00:00Z', type: 'MEMBER_CREATED', actor_id: sampleAdmin.id, subject_user_id: sampleUser.id, ip: '100.64.0.2', user_agent: ua, details: { role: 'ADULT', via: 'api' } },
  { id: 'e01', created_at: '2026-12-01T09:00:00Z', type: 'MEMBER_CREATED', actor_id: null, subject_user_id: sampleAdmin.id, ip: null, user_agent: null, details: { role: 'ADMIN', via: 'cli' } }
];

/** One list of each visibility: the family's, one Sofía shares with Leo, and her private one. */
export const sampleShoppingLists: ShoppingList[] = [
  { id: 'l1', name: 'Súper', owner_id: sampleAdmin.id, visibility: 'FAMILY', shared_with: [], open_items: 5, checked_items: 2, created_at: '2026-12-20T10:00:00Z', updated_at: '2026-12-20T10:00:00Z' },
  { id: 'l2', name: 'Cumpleaños de Mamá', owner_id: sampleUser.id, visibility: 'SHARED', shared_with: [sampleMembers[2].id], open_items: 1, checked_items: 0, created_at: '2026-12-21T10:00:00Z', updated_at: '2026-12-21T10:00:00Z' },
  { id: 'l3', name: 'Farmacia', owner_id: sampleUser.id, visibility: 'PRIVATE', shared_with: [], open_items: 0, checked_items: 0, created_at: '2026-12-22T10:00:00Z', updated_at: '2026-12-22T10:00:00Z' }
];

const sampleItem: ShoppingItem = {
  id: 'i1',
  list_id: 'l1',
  name: 'Leche',
  quantity: '2 L',
  note: 'La deslactosada',
  category: 'DAIRY',
  checked: false,
  checked_at: null,
  checked_by_id: null,
  added_by_id: sampleAdmin.id,
  created_at: '2026-12-26T15:04:05Z',
  updated_at: '2026-12-26T15:04:05Z'
};
const checkedBySofia = { checked: true, checked_at: '2026-12-26T18:30:00Z', checked_by_id: sampleUser.id };

/** The items of the first sample list: five to buy and two in the cart. */
export const sampleShoppingItems: ShoppingItem[] = [
  sampleItem,
  { ...sampleItem, id: 'i2', name: 'Tomates', quantity: '1 kg', note: null, category: 'PRODUCE' },
  { ...sampleItem, id: 'i3', name: 'Aguacates', quantity: '4', note: 'Que estén maduros', category: 'PRODUCE' },
  { ...sampleItem, id: 'i4', name: 'Pan integral', quantity: null, note: null, category: 'BAKERY' },
  { ...sampleItem, id: 'i5', name: 'Pilas AA', quantity: null, note: null, category: 'OTHER' },
  { ...sampleItem, ...checkedBySofia, id: 'i6', name: 'Huevos', quantity: '1 docena', note: null, category: 'DAIRY' },
  { ...sampleItem, ...checkedBySofia, id: 'i7', name: 'Detergente', quantity: null, note: null, category: 'CLEANING' }
];
