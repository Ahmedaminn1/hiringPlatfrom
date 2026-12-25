import { requireAdminToken } from '../../../../../lib/admin-session';
import { ApiError, apiFetch } from '../../../../../lib/api';

export const dynamic = 'force-dynamic';

const HERE = '/admin/cvs';
// 303, so the browser asks for the page and does not post to it.
const go = (to: string) => new Response(null, { status: 303, headers: { location: to } });

// A POST from the list (each download is written to the audit log). The cookie is SameSite=Lax.
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const token = await requireAdminToken(HERE);
  const { id } = await params;
  let res: Response;
  try {
    res = await apiFetch(`/v1/admin/cv-leads/${encodeURIComponent(id)}/open`, { method: 'POST', token });
  } catch (e) {
    if (!(e instanceof ApiError)) console.error(JSON.stringify({ event: 'cv_download_failed' }));
    return go(`${HERE}?problem=failed`);
  }
  if (res.status === 401) return go(`/admin/session/refresh?next=${encodeURIComponent(HERE)}`);
  if (!res.ok) return go(`${HERE}?problem=${res.status === 404 ? 'document_not_found' : 'failed'}`);
  const headers = new Headers({ 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
  for (const name of ['content-type', 'content-disposition']) {
    const value = res.headers.get(name);
    if (value) headers.set(name, value);
  }
  return new Response(res.body, { headers });
}
