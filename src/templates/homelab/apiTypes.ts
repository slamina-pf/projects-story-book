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
  /** When the account was created (RFC 3339) */
  created_at: string;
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
  /** Stable machine-readable code, e.g. `INVALID_CREDENTIALS`, `USERNAME_TAKEN` */
  code: string;
  /** Human-readable explanation from the API */
  detail?: string;
  /** Every invalid field, on 422 responses */
  errors?: ApiFieldError[];
  /** Seconds from the `Retry-After` header, on 429 responses (not part of the body: set it from the header) */
  retryAfterSeconds?: number;
}

/** One page of a list (`GET /sessions`, `GET /users`): pass `next_cursor` as `cursor` for the next page. */
export interface Page<T> {
  /** The items of this page */
  items: T[];
  /** Cursor for the next page; null on the last page */
  next_cursor: string | null;
}
