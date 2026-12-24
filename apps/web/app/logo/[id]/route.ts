import { apiFetch } from '../../../lib/api';
import { shrinkLogo, sized } from '../../../lib/logo-size';

// A listed job's company logo, served from this site so the page never talks to the API. Only the API decides who has one.
export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!UUID.test(id)) return new Response(null, { status: 404 });
  const seen = req.headers.get('if-none-match');
  let res: Response;
  try {
    res = await apiFetch(`/v1/public/jobs/${id}/logo`, seen ? { ifNoneMatch: sized.strip(seen) } : {});
  } catch {
    return new Response(null, { status: 502 });
  }
  // The picture can be replaced at any time: the browser keeps its copy but asks again (304 while it is the same).
  const etag = res.headers.get('etag');
  const caching = (tag: string | null): Record<string, string> => ({ 'cache-control': 'public, no-cache', ...(tag ? { etag: tag } : {}) });
  // A copy kept from before the pictures were shrunk keeps its old tag and stays as it is until the company changes it.
  if (res.status === 304) return new Response(null, { status: 304, headers: caching(seen) });
  if (!res.ok) return new Response(null, { status: res.status === 404 ? 404 : 502 });
  const small = await shrinkLogo(res, etag);
  return new Response(small ?? res.body, {
    headers: {
      'content-type': small ? 'image/webp' : (res.headers.get('content-type') ?? 'image/png'),
      'x-content-type-options': 'nosniff',
      'content-security-policy': "default-src 'none'; sandbox",
      ...caching(small && etag ? sized.mark(etag) : etag),
    },
  });
}
