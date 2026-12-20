// Company and admin sessions end 45 minutes after sign-in, whatever the user does: refreshing the access token does not extend
// it. The deadline sits in its own httpOnly cookie (kept a day, so we can tell "expired" from "never signed in").

export const SESSION_MINUTES = 45;

export type StaffRole = 'employer' | 'admin';

export const DEADLINE_COOKIE: Record<StaffRole, string> = { employer: 'hp_staff_dl', admin: 'hp_admin_dl' };

/** Milliseconds since epoch, or null when the cookie is missing or not a number. */
export function parseDeadline(raw: string | undefined): number | null {
  const n = Number(raw);
  return raw && Number.isFinite(n) ? n : null;
}

export function newDeadline(): number {
  return Date.now() + SESSION_MINUTES * 60_000;
}

export function secondsLeft(deadline: number): number {
  return Math.max(1, Math.floor((deadline - Date.now()) / 1000));
}

/** Where a page sends the browser when the session is over (the route clears the cookies, then shows the page). */
export function endPath(role: StaffRole, next: string): string {
  return `/session/end?role=${role}&next=${encodeURIComponent(next)}`;
}
