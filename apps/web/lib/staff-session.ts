import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { Tokens } from './session';
import { DEADLINE_COOKIE, endPath, newDeadline, parseDeadline, secondsLeft } from './session-limit';

// The company staff session: the same idea as the candidate's (httpOnly cookies set by the web server), under other names so a
// candidate and a staff member on the same browser never share a token.

export const STAFF_ACCESS_COOKIE = 'hp_staff_at';
export const STAFF_REFRESH_COOKIE = 'hp_staff_rt';
const REFRESH_DAYS = 7;
const LOGIN = '/employer/login';
const REFRESH = '/employer/session/refresh';

const base = () => ({ httpOnly: true, sameSite: 'lax' as const, path: '/', secure: process.env.NODE_ENV === 'production' });

/** `fresh` is a new sign-in (starts the 45 minutes); a refresh keeps the deadline it already has. */
export async function setStaffSession(t: Tokens, fresh = false): Promise<void> {
  const jar = await cookies();
  const kept = parseDeadline(jar.get(DEADLINE_COOKIE.employer)?.value);
  const deadline = fresh || kept === null ? newDeadline() : kept;
  const left = secondsLeft(deadline);
  jar.set(DEADLINE_COOKIE.employer, String(deadline), { ...base(), maxAge: 24 * 3600 });
  jar.set(STAFF_ACCESS_COOKIE, t.access_token, { ...base(), maxAge: Math.min(left, Math.max(30, t.expires_in - 10)) });
  jar.set(STAFF_REFRESH_COOKIE, t.refresh_token, { ...base(), maxAge: Math.min(left, REFRESH_DAYS * 24 * 3600) });
}

/** True when the 45 minutes are over (or an older session has no deadline at all). */
export async function staffSessionOver(): Promise<boolean> {
  const jar = await cookies();
  const dl = parseDeadline(jar.get(DEADLINE_COOKIE.employer)?.value);
  const has = Boolean(jar.get(STAFF_ACCESS_COOKIE)?.value || jar.get(STAFF_REFRESH_COOKIE)?.value);
  if (dl === null) return has;
  return Date.now() >= dl;
}

export async function clearStaffSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(STAFF_ACCESS_COOKIE);
  jar.delete(STAFF_REFRESH_COOKIE);
  jar.delete(DEADLINE_COOKIE.employer);
}

export async function readStaffRefreshToken(): Promise<string | undefined> {
  return (await cookies()).get(STAFF_REFRESH_COOKIE)?.value;
}

export async function staffAccessTokenOrNull(): Promise<string | undefined> {
  if (await staffSessionOver()) return undefined;
  return (await cookies()).get(STAFF_ACCESS_COOKIE)?.value;
}

/** The access token for a company page. No session: to the login. Only the refresh token left: to the refresh route. */
export async function requireStaffToken(next: string): Promise<string> {
  if (await staffSessionOver()) redirect(endPath('employer', next));
  const jar = await cookies();
  const at = jar.get(STAFF_ACCESS_COOKIE)?.value;
  if (at) return at;
  const q = `?next=${encodeURIComponent(next)}`;
  redirect(jar.get(STAFF_REFRESH_COOKIE)?.value ? `${REFRESH}${q}` : `${LOGIN}${q}`);
}
