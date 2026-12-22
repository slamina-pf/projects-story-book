import type { ApiProblem, Role } from '../apiTypes';

/** Field-level messages of a 422 response, keyed by field name. */
export const fieldErrorsOf = (error?: ApiProblem): Record<string, string> =>
  Object.fromEntries((error?.errors ?? []).map((e) => [e.field, e.message]));

/** "Try again in 15 minutes." from a Retry-After value, or a generic "later". */
export const retryText = (seconds?: number): string => {
  if (!seconds || seconds <= 0) return 'Try again later.';
  const minutes = Math.ceil(seconds / 60);
  return `Try again in ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}.`;
};

/**
 * The message to show in a form's alert for an API error, or null when nothing should be
 * shown there (no error, or a 422 whose every field is shown next to its control).
 */
export const alertMessageOf = (
  error: ApiProblem | undefined,
  messages: Record<string, string>,
  formFields: string[]
): string | null => {
  if (!error) return null;
  if (error.code === 'VALIDATION_FAILED') {
    const unmatched = (error.errors ?? []).filter((e) => !formFields.includes(e.field));
    if (unmatched.length === 0) return null;
    return unmatched.map((e) => `${e.field}: ${e.message}`).join(' ');
  }
  if (error.code === 'TOO_MANY_REQUESTS') return `${messages.TOO_MANY_REQUESTS ?? 'Too many attempts.'} ${retryText(error.retryAfterSeconds)}`;
  return messages[error.code] ?? error.detail ?? 'Something went wrong. Please try again.';
};

/** Alert color for an API error: warning for "wait and retry" errors, danger for the rest. */
export const alertVariantOf = (error?: ApiProblem) =>
  error && (error.status === 429 || error.status === 503) ? 'warning' : 'danger';

export const roleLabels: Record<Role, string> = {
  ADMIN: 'Admin',
  ADULT: 'Adult',
  CHILD: 'Child',
  GUEST: 'Guest'
};

export const roleBadgeVariant: Record<Role, 'primary' | 'info' | 'success' | 'secondary'> = {
  ADMIN: 'primary',
  ADULT: 'info',
  CHILD: 'success',
  GUEST: 'secondary'
};

const dateTime = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' });
const dateOnly = new Intl.DateTimeFormat('en', { dateStyle: 'long' });

/** "Dec 10, 2026, 3:04 PM" in the viewer's time zone. */
export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));

/** "December 10, 2026" in the viewer's time zone. */
export const formatDate = (iso: string) => dateOnly.format(new Date(iso));

// A `YYYY-MM-DD` date has no time zone: format it as UTC so it never shifts a day.
const calendarDate = new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' });

/** "April 23, 1990" for a `YYYY-MM-DD` date (birthdays), the same in every time zone. */
export const formatCalendarDate = (date: string) => calendarDate.format(new Date(`${date}T00:00:00Z`));

/** Today as `YYYY-MM-DD` in the viewer's time zone (the `max` of a birthday field). */
export const todayIso = () => {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
};

/** Whether a permission list (from `GET /users/me`) includes `permission`. */
export const can = (permissions: readonly string[] | undefined, permission: string) => Boolean(permissions?.includes(permission));

const platforms: [RegExp, string][] = [
  [/iPhone/, 'iPhone'],
  [/iPad/, 'iPad'],
  [/Android/, 'Android'],
  [/CrOS/, 'ChromeOS'],
  [/Mac OS X|Macintosh/, 'Mac'],
  [/Windows/, 'Windows'],
  [/Linux/, 'Linux']
];

// Order matters: Edge and Opera also say "Chrome", and Chrome also says "Safari".
const browsers: [RegExp, string][] = [
  [/Edg\//, 'Edge'],
  [/OPR\//, 'Opera'],
  [/Firefox\//, 'Firefox'],
  [/Chrome\//, 'Chrome'],
  [/Safari\//, 'Safari']
];

/** A readable device name from a User-Agent: "Firefox on Linux", "Safari on iPhone". */
export const describeDevice = (userAgent: string | null): string => {
  if (!userAgent) return 'Unknown device';
  const platform = platforms.find(([re]) => re.test(userAgent))?.[1];
  const browser = browsers.find(([re]) => re.test(userAgent))?.[1];
  if (browser && platform) return `${browser} on ${platform}`;
  if (browser || platform) return (browser ?? platform)!;
  // Not a browser (an app or a script): its first product token, e.g. "PostmanRuntime".
  return userAgent.split(/[\s/]/)[0] || 'Unknown device';
};
