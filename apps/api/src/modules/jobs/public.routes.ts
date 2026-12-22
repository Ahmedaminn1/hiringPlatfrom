import { withSession } from '../../db/session.js';
import { fail } from '../../http/errors/index.js';
import { readQuery, type ModuleDeps } from '../../http/route-kit.js';
import { decodeCursor, encodeCursor } from '../../shared/cursor.js';
import { presentPublicJob } from '../../shared/presenters.js';
import type { Router } from '../../types.js';
import { jobPosting } from './job-posting.js';
import { PublicJobRepository, type PublicJobFilters } from './public-job.repository.js';
import { PublicJobsQuery } from './schemas.js';

/** GET /v1/public/jobs (listPublicJobs). Anyone may read it, so it runs with no caller context. */
export function registerPublicJobRoutes(app: Router, { db, webBaseUrl }: ModuleDeps): void {
  /** GET /v1/public/categories (listCategories): the 12 sectors in their order, focus first. */
  app.get('/public/categories', async (c) => c.json(await withSession(db, null, (tx) => new PublicJobRepository(tx).categories())));

  /**
   * GET /v1/public/jobs/:slug (getPublicJob). 410 when the job was published and is now closed or expired, 404 when it never was.
   * fit_hint stays null: this route is public (no token is read), and the hint needs the candidate's own data.
   */
  app.get('/public/jobs/:slug', async (c) => {
    const slug = c.req.param('slug');
    if (!/^[a-z0-9-]{1,80}$/.test(slug)) throw fail('not_found');
    return c.json(
      await withSession(db, null, async (tx) => {
        const repo = new PublicJobRepository(tx);
        const row = await repo.bySlug(slug);
        if (row === null) throw fail((await repo.gone(slug)) ? 'job_gone' : 'not_found');
        const applicants = (await repo.applicantCounts([row.id])).get(row.id) ?? 0;
        const has_logo = (await repo.logoJobs([row.id])).has(row.id);
        const gender_pref = (await repo.genderOf([row.id])).get(row.id) ?? 'any';
        const company_contact = await repo.contactOfJob(row.id);
        return {
          ...presentPublicJob(row.id, row),
          applicants,
          has_logo,
          gender_pref,
          company_contact,
          job_posting_jsonld: jobPosting(row, `${webBaseUrl}/jobs/${row.slug}`),
          fit_hint: null,
        };
      }),
    );
  });

  /** GET /v1/public/jobs/:id/company: the company page, reached from a listed job (the company's own id is never shown). */
  app.get('/public/jobs/:id/company', async (c) => {
    const id = c.req.param('id');
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id)) throw fail('not_found');
    return c.json(
      await withSession(db, null, async (tx) => {
        const repo = new PublicJobRepository(tx);
        const company = await repo.companyOfJob(id);
        if (company === null) throw fail('not_found');
        const rows = await repo.companyJobs(id);
        const counts = await repo.applicantCounts(rows.map((r) => r.id));
        const logos = await repo.logoJobs(rows.map((r) => r.id));
        const genders = await repo.genderOf(rows.map((r) => r.id));
        return {
          name: company.company_name,
          industry: company.industry,
          verified: company.verified,
          typical_response_days: company.avg_response_days,
          open_jobs: company.open_jobs,
          has_logo: logos.has(id),
          has_cover: await repo.hasCover(id),
          contact: await repo.contactOfJob(id),
          jobs: rows.map((r) => ({
            ...presentPublicJob(r.id, r),
            applicants: counts.get(r.id) ?? 0,
            has_logo: logos.has(r.id),
            gender_pref: genders.get(r.id) ?? 'any',
          })),
        };
      }),
    );
  });

  app.get('/public/jobs', async (c) => {
    const q = readQuery(c, PublicJobsQuery);
    const after = q.cursor ? decodeCursor(q.cursor) : null;
    const filters: PublicJobFilters = [
      q.q ?? null,
      q.category ?? null,
      q.city ?? null,
      q.employment_type ?? null,
      q.workplace ?? null,
      q.posted ? Number(q.posted) : null,
      q.min_salary ?? null,
      q.gender ?? null,
    ];
    return c.json(
      await withSession(db, null, async (tx) => {
        const repo = new PublicJobRepository(tx);
        // One more row than asked for tells us whether there is a next page.
        const rows = await repo.page(filters, after, q.limit + 1);
        const facets = await repo.facets(filters);
        const page = rows.slice(0, q.limit);
        const counts = await repo.applicantCounts(page.map((r) => r.id));
        const logos = await repo.logoJobs(page.map((r) => r.id));
        const genders = await repo.genderOf(page.map((r) => r.id));
        const last = page[page.length - 1];
        return {
          items: page.map((r) => ({
            ...presentPublicJob(r.id, r),
            applicants: counts.get(r.id) ?? 0,
            has_logo: logos.has(r.id),
            gender_pref: genders.get(r.id) ?? 'any',
          })),
          facets,
          total: Object.values(facets.category ?? {}).reduce((a, b) => a + b, 0),
          next_cursor: rows.length > q.limit && last ? encodeCursor(last.cursor_ts, last.id) : null,
        };
      }),
    );
  });
}
