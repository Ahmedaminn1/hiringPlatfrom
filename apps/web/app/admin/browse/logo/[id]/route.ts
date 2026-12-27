import { requireAdminToken } from '../../../../../lib/admin-session';
import { apiFetch } from '../../../../../lib/api';

export const dynamic = 'force-dynamic';

// A company's logo for the admin lists. The public one only covers verified companies with a listed job.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const token = await requireAdminToken('/admin/browse/jobs');
  const { id } = await params;
  const res = await apiFetch(`/v1/admin/companies/${encodeURIComponent(id)}/logo`, { token }).catch(() => null);
  if (!res?.ok) return new Response(null, { status: 404 });
  return new Response(res.body, {
    headers: {
      'content-type': res.headers.get('content-type') ?? 'application/octet-stream',
      'x-content-type-options': 'nosniff',
      'cache-control': 'private, no-cache',
    },
  });
}
