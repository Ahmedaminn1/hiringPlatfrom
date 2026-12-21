import { ApiError, apiFetch } from '../../../../../lib/api';
import { requireStaffToken } from '../../../../../lib/staff-session';
import { UUID } from '../../../employees/staff-act';

export const dynamic = 'force-dynamic';

// The applicant's photo for the avatar in the applicants list; the API serves it only from the stage where the name shows in full.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) return new Response(null, { status: 404 });
  const token = await requireStaffToken(`/employer/applications/${id}`);
  let res: Response;
  try {
    res = await apiFetch(`/v1/company/applications/${id}/photo`, { token });
  } catch (e) {
    if (!(e instanceof ApiError)) console.error(JSON.stringify({ event: 'applicant_photo_failed' }));
    return new Response(null, { status: 502 });
  }
  if (!res.ok) return new Response(null, { status: res.status === 401 ? 401 : 404 });
  const headers = new Headers({ 'cache-control': 'private, max-age=300', 'x-content-type-options': 'nosniff' });
  const type = res.headers.get('content-type');
  if (type) headers.set('content-type', type);
  return new Response(res.body, { headers });
}
