import { cookies } from 'next/headers';
import { getMyInbox, type Inbox } from './post-hire';
import { ACCESS_COOKIE } from './session';

const NONE: Inbox = { offers: 0, interviews: 0, absences: 0, updates: 0, total: 0 };

/** How many things wait for the signed-in candidate's answer, for the badge in the header. Never throws: the header must always render. */
export async function myInbox(): Promise<Inbox> {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!token) return NONE;
  try {
    const r = await getMyInbox(token);
    return r.ok ? r.data : NONE;
  } catch {
    return NONE;
  }
}
