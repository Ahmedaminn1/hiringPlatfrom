import { getCompanyOfJob } from '../../../lib/candidate';

// The small company card shown when a visitor points at a company name or logo. Public data only, read through the same API call as the
// company page; the browser may keep it for a minute.
export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!UUID.test(id)) return new Response(null, { status: 404 });
  let r;
  try {
    r = await getCompanyOfJob(id);
  } catch {
    return new Response(null, { status: 502 });
  }
  if (!r.ok) return new Response(null, { status: r.problem.status === 404 ? 404 : 502 });
  const c = r.data;
  return Response.json(
    {
      name: c.name,
      industry: c.industry,
      verified: c.verified,
      typical_response_days: c.typical_response_days,
      open_jobs: c.open_jobs,
      has_logo: Boolean(c.has_logo),
      jobs: c.jobs.slice(0, 5).map((j) => ({ slug: j.slug, title: j.title, city: j.city })),
    },
    { headers: { 'cache-control': 'public, max-age=60' } },
  );
}
