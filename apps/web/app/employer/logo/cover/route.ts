import { apiFetch } from '../../../../lib/api';
import { staffAccessTokenOrNull } from '../../../../lib/staff-session';

// The company's own cover, for the preview on its settings page (also before the company is verified).
export const dynamic = 'force-dynamic';

export async function GET() {
  const token = await staffAccessTokenOrNull();
  if (!token) return new Response(null, { status: 401 });
  let res: Response;
  try {
    res = await apiFetch('/v1/employer/company/cover/file', { token });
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
