import { apiFetch } from '../../../../lib/api';
import { accessTokenOrNull } from '../../../../lib/session';

// The candidate's own photo, for their profile header and edit page. Nobody else is served this.
export const dynamic = 'force-dynamic';

export async function GET() {
  const token = await accessTokenOrNull();
  if (!token) return new Response(null, { status: 401 });
  let res: Response;
  try {
    res = await apiFetch('/v1/me/photo/file', { token });
  } catch {
    return new Response(null, { status: 502 });
  }
  if (!res.ok) return new Response(null, { status: res.status === 404 ? 404 : 502 });
  return new Response(res.body, {
    headers: {
      'content-type': res.headers.get('content-type') ?? 'image/png',
      'x-content-type-options': 'nosniff',
      'content-security-policy': "default-src 'none'; sandbox",
      'cache-control': 'private, no-cache',
    },
  });
}
