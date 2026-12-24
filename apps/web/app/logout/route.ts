import { logoutApi } from '../../lib/candidate';
import { clearSession, readRefreshToken } from '../../lib/session';

// A plain form post and a full page load, not a server action: after an action the router reloaded every link of the menu
// first, so on a slow phone the page stayed as it was and the visitor looked signed in.
export const dynamic = 'force-dynamic';

export async function POST(request: Request): Promise<Response> {
  // Another site must not be able to sign a visitor out.
  if (request.headers.get('sec-fetch-site') === 'cross-site') return new Response(null, { status: 403 });
  const rt = await readRefreshToken();
  if (rt) await logoutApi(rt).catch(() => undefined); // the cookies go either way
  await clearSession();
  return new Response(null, { status: 303, headers: { location: '/' } });
}
