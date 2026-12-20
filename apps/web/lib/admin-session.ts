import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { Tokens } from './session';
import { DEADLINE_COOKIE, endPath, newDeadline, parseDeadline, secondsLeft } from './session-limit';

// The platform admin session: like the company staff's, under its own names so the two never share a token.

export const ADMIN_ACCESS_COOKIE = 'hp_admin_at';
export const ADMIN_REFRESH_COOKIE = 'hp_admin_rt';
const REFRESH_DAYS = 1;

const base = () => ({ httpOnly: true, sameSite: 'lax' as const, path: '/', secure: process.env.NODE_ENV === 'production' });

/** `fresh` is a new sign-in (starts the 45 minutes); a refresh keeps the deadline it already has. */
export async function setAdminSession(t: Tokens, fresh = false): Promise<void> {
  const jar = await cookies();
  const kept = parseDeadline(jar.get(DEADLINE_COOKIE.admin)?.value);
  const deadline = fresh || kept === null ? newDeadline() : kept;
  const left = secondsLeft(deadline);
  jar.set(DEADLINE_COOKIE.admin, String(deadline), { ...base(), maxAge: 24 * 3600 });
  jar.set(ADMIN_ACCESS_COOKIE, t.access_token, { ...base(), maxAge: Math.min(left, Math.max(30, t.expires_in - 10)) });
  jar.set(ADMIN_REFRESH_COOKIE, t.refresh_token, { ...base(), maxAge: Math.min(left, REFRESH_DAYS * 24 * 3600) });
}

/** True when the 45 minutes are over (or an older session has no deadline at all). */
export async function adminSessionOver(): Promise<boolean> {
  const jar = await cookies();
  const dl = parseDeadline(jar.get(DEADLINE_COOKIE.admin)?.value);
  const has = Boolean(jar.get(ADMIN_ACCESS_COOKIE)?.value || jar.get(ADMIN_REFRESH_COOKIE)?.value);
  if (dl === null) return has;
  return Date.now() >= dl;
}

export async function clearAdminSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(ADMIN_ACCESS_COOKIE);
  jar.delete(ADMIN_REFRESH_COOKIE);
  jar.delete(DEADLINE_COOKIE.admin);
}

export async function readAdminRefreshToken(): Promise<string | undefined> {
  return (await cookies()).get(ADMIN_REFRESH_COOKIE)?.value;
}

/** The access token for an admin page. No session: to the sign-in. Only the refresh token left: to the refresh route. */
export async function requireAdminToken(next: string): Promise<string> {
  if (await adminSessionOver()) redirect(endPath('admin', next));
  const jar = await cookies();
  const at = jar.get(ADMIN_ACCESS_COOKIE)?.value;
  if (at) return at;
  const q = `?next=${encodeURIComponent(next)}`;
  redirect(jar.get(ADMIN_REFRESH_COOKIE)?.value ? `/admin/session/refresh${q}` : `/admin/login${q}`);
}
