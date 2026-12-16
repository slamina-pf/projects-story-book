// Sample API data for the homelab templates' stories and tests (shaped like real API responses).
import type { ApiProblem, Session, User } from '../apiTypes';

export const sampleUser: User = {
  id: '0193b5c4-7e2a-7c3d-9f10-2b4c6d8e0a1f',
  username: 'sofia',
  display_name: 'Sofía',
  role: 'ADULT',
  family_id: '0193b5c4-7e2a-7c3d-9f10-000000000001',
  is_active: true,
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
  created_at: '2026-12-01T09:00:00Z'
};

export const sampleMembers: User[] = [
  sampleAdmin,
  sampleUser,
  { ...sampleUser, id: '0193b5c4-7e2a-7c3d-9f10-2b4c6d8e0a20', username: 'leo', display_name: 'Leo', role: 'CHILD', created_at: '2026-12-11T17:30:00Z' },
  { ...sampleUser, id: '0193b5c4-7e2a-7c3d-9f10-2b4c6d8e0a30', username: 'abuela', display_name: 'Abuela', role: 'GUEST', is_active: false, created_at: '2026-12-12T10:00:00Z' }
];
