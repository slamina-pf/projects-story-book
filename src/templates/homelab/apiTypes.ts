// Shapes of the homelab-api JSON, so API responses can be passed to the templates unchanged.
// Field names are the API's (snake_case); keep them in step with the API's OpenAPI spec.

/** What a family member may do. Only `ADMIN` can add members. */
export type Role = 'ADMIN' | 'ADULT' | 'CHILD' | 'GUEST';

/** A family member (`UserOut`), as returned by `GET /users/me`, `GET /users/{id}` and `POST /users`. */
export interface User {
  /** Member id (UUID) */
  id: string;
  /** Sign-in name: 3–32 lowercase letters, digits, `.`, `_` or `-` */
  username: string;
  /** Name shown in the app */
  display_name: string;
  /** What the member may do */
  role: Role;
  /** The member's family (UUID) */
  family_id: string;
  /** False once the member is deactivated; they can't sign in */
  is_active: boolean;
  /** True after an ADMIN reset the password, until the member chooses their own */
  must_change_password: boolean;
  /** Colour of the member's calendar events, `#RRGGBB` */
  calendar_color: string;
  /** Birthday (`YYYY-MM-DD`), or null when not set */
  birth_date: string | null;
  /** Profile picture: download it from `GET /files/{avatar_file_id}/content`; null when there is none */
  avatar_file_id: string | null;
  /** When the account was created (RFC 3339) */
  created_at: string;
}

/**
 * A permission name (`<module>.<action>`). The known ones are listed; the API may add more,
 * so any string is accepted.
 */
export type Permission =
  | 'users.write'
  | 'sessions.manage'
  | 'audit.read'
  | 'calendar.read'
  | 'calendar.write'
  | 'shopping.read'
  | 'shopping.write'
  | 'chores.read'
  | 'chores.write'
  | 'chores.complete'
  | 'chores.approve'
  | 'finances.read'
  | 'finances.write'
  | (string & {});

/** The signed-in user (`MeOut`), as returned by `GET /users/me`: a `User` plus what they may do. */
export interface Me extends User {
  /** Every permission the user's role grants, sorted */
  permissions: Permission[];
}

/** The body of `PATCH /users/me`: only the fields to change (`birth_date: null` clears it). */
export interface ProfileUpdate {
  display_name?: string;
  calendar_color?: string;
  birth_date?: string | null;
}

/** The body of `PATCH /users/{id}` (ADMINs): the profile fields plus the role. */
export interface MemberUpdate extends ProfileUpdate {
  role?: Role;
}

/** The body of `POST /users/{id}:reset-password` (ADMINs). */
export interface ResetPasswordValues {
  /** The temporary password, 8–128 characters; the member must replace it at next sign-in */
  new_password: string;
}

/** Kind of security event in the audit log. */
export type AuditEventType =
  | 'LOGIN_SUCCEEDED'
  | 'LOGIN_FAILED'
  | 'LOGIN_RATE_LIMITED'
  | 'SIGNED_OUT'
  | 'SESSION_REVOKED'
  | 'ALL_SESSIONS_REVOKED'
  | 'PASSWORD_CHANGED'
  | 'PASSWORD_RESET'
  | 'MEMBER_CREATED'
  | 'MEMBER_UPDATED'
  | 'MEMBER_DEACTIVATED'
  | 'MEMBER_REACTIVATED'
  | 'AVATAR_CHANGED';

/** One security event (`AuditEventOut`), as returned by `GET /audit-events` (newest first). */
export interface AuditEvent {
  /** Event id (UUID) */
  id: string;
  /** When it happened (RFC 3339) */
  created_at: string;
  /** What happened. Unknown future types are shown by their name */
  type: AuditEventType | (string & {});
  /** Who did it; null when it was done from the server's command line */
  actor_id: string | null;
  /** The member it was about, if any */
  subject_user_id: string | null;
  /** Client IP of the request */
  ip: string | null;
  /** Browser or app of the request */
  user_agent: string | null;
  /** Extra facts, e.g. `{"reason": "WRONG_PASSWORD"}` or `{"role": {"from": "ADULT", "to": "ADMIN"}}` */
  details: Record<string, unknown>;
}

/** Filters of `GET /audit-events`. */
export interface AuditEventFilters {
  /** Only events of this type */
  type?: AuditEventType;
  /** Only events about this member */
  subject_user_id?: string;
}

/** A device the user is signed in on (`SessionOut`), as returned by `GET /sessions`. */
export interface Session {
  /** Session id (UUID), for `DELETE /sessions/{id}` */
  id: string;
  /** When the user signed in on this device (RFC 3339) */
  created_at: string;
  /** Last request from this device (RFC 3339) */
  last_used_at: string;
  /** When the session ends if unused (RFC 3339) */
  expires_at: string;
  /** Browser or app that signed in, to tell devices apart */
  user_agent: string | null;
  /** True for the session making the request: "this device" */
  current: boolean;
}

/**
 * Who sees a shared thing: `FAMILY` everyone except guests, `PRIVATE` only its owner,
 * `SHARED` its owner and the members in `shared_with`.
 */
export type Visibility = 'FAMILY' | 'PRIVATE' | 'SHARED';

/** Aisle of the store, in the order the lists show them. */
export type ItemCategory =
  | 'PRODUCE'
  | 'MEAT'
  | 'DAIRY'
  | 'BAKERY'
  | 'PANTRY'
  | 'FROZEN'
  | 'DRINKS'
  | 'CLEANING'
  | 'PERSONAL_CARE'
  | 'PHARMACY'
  | 'HOUSEHOLD'
  | 'OTHER';

/** A shopping list without its items (`ShoppingListOut`), as returned by `GET /shopping-lists`. */
export interface ShoppingList {
  /** List id (UUID) */
  id: string;
  /** Name of the list */
  name: string;
  /** Who created it: the only one who can change who sees it */
  owner_id: string;
  /** Who sees it */
  visibility: Visibility;
  /** Members who see a `SHARED` list besides its owner; empty otherwise */
  shared_with: string[];
  /** Items still to buy */
  open_items: number;
  /** Items already checked off */
  checked_items: number;
  /** When it was created (RFC 3339) */
  created_at: string;
  /** When the list itself last changed; its items don't count (RFC 3339) */
  updated_at: string;
}

/** The body of `POST /shopping-lists`. */
export interface ShoppingListCreate {
  /** 1–80 characters */
  name: string;
  /** Who sees it (the API's default is `FAMILY`) */
  visibility?: Visibility;
  /** Member ids; only with `visibility: 'SHARED'` */
  shared_with?: string[];
}

/** The body of `PATCH /shopping-lists/{id}`: only the fields to change. */
export interface ShoppingListUpdate {
  name?: string;
  /** Owner only. Leaving `SHARED` forgets who it was shared with */
  visibility?: Visibility;
  /** Owner only. Replaces the whole selection */
  shared_with?: string[];
}

/** An item of a shopping list (`ShoppingItemOut`), as returned by `GET /shopping-lists/{id}/items`. */
export interface ShoppingItem {
  /** Item id (UUID) */
  id: string;
  /** The list it is on (UUID) */
  list_id: string;
  /** What to buy */
  name: string;
  /** How much, as free text ("2 L") */
  quantity: string | null;
  /** Anything else to know */
  note: string | null;
  /** Aisle of the store. Unknown future categories are shown under "Other" */
  category: ItemCategory | (string & {});
  /** True when it is in the cart */
  checked: boolean;
  /** When it was checked off (RFC 3339); null while unchecked */
  checked_at: string | null;
  /** Who checked it off */
  checked_by_id: string | null;
  /** Who added it */
  added_by_id: string | null;
  /** When it was added (RFC 3339) */
  created_at: string;
  /** When it last changed (RFC 3339) */
  updated_at: string;
}

/** The body of `POST /shopping-lists/{id}/items`. */
export interface ShoppingItemCreate {
  /** 1–120 characters */
  name: string;
  /** Up to 30 characters */
  quantity?: string;
  /** Up to 200 characters */
  note?: string;
  /** The API's default is `OTHER` */
  category?: ItemCategory;
}

/** The body of `PATCH /shopping-lists/{id}/items/{item_id}`: only the fields to change (`null` clears quantity and note). */
export interface ShoppingItemUpdate {
  name?: string;
  quantity?: string | null;
  note?: string | null;
  category?: ItemCategory;
  checked?: boolean;
}

/** One invalid field of a 422 response. */
export interface ApiFieldError {
  /** Field name, e.g. `username`; query and path parameters start with `query.` / `path.` */
  field: string;
  /** What is wrong with it */
  message: string;
}

/** An API error: the problem+json body (RFC 9457) the API sends for every 4xx/5xx. */
export interface ApiProblem {
  /** HTTP status code */
  status: number;
  /** Stable machine-readable code, e.g. `INVALID_CREDENTIALS`, `USERNAME_TAKEN`, `LAST_ADMIN`, `PASSWORD_CHANGE_REQUIRED` */
  code: string;
  /** Human-readable explanation from the API */
  detail?: string;
  /** Every invalid field, on 422 responses */
  errors?: ApiFieldError[];
  /** Seconds from the `Retry-After` header, on 429 responses (not part of the body: set it from the header) */
  retryAfterSeconds?: number;
}

/** One page of a list (`GET /sessions`, `GET /users`, `GET /audit-events`): pass `next_cursor` as `cursor` for the next page. */
export interface Page<T> {
  /** The items of this page */
  items: T[];
  /** Cursor for the next page; null on the last page */
  next_cursor: string | null;
}
