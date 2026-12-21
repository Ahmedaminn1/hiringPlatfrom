import { BaseRepository } from '../../db/base-repository.js';
import { withSession } from '../../db/session.js';
import { fail } from '../../http/errors/index.js';
import { idParam, requireActor, type ModuleDeps } from '../../http/route-kit.js';
import type { Router } from '../../types.js';

const iso = (v: Date | string): string => new Date(v).toISOString();

interface JobRow {
  id: string;
  slug: string;
  title: string;
  city: string;
  status: string;
  published_at: Date | string | null;
  created_at: Date | string;
  applicants: number;
  shortlisted: number;
}

interface ApplicantRow {
  id: string;
  candidate_name: string;
  candidate_city: string | null;
  status: string;
  submitted_at: Date | string;
}

/** What an admin sees of one company: its jobs and who applied. Contact details are not here (they have their own audited read). */
class AdminCompanyRepository extends BaseRepository {
  jobs(companyId: string): Promise<JobRow[]> {
    return this.many<JobRow>(
      `SELECT j.id, j.slug, j.title, j.city, j.status::text AS status, j.published_at, j.created_at,
              count(a.id) FILTER (WHERE a.status <> 'draft')::int AS applicants,
              count(a.id) FILTER (WHERE a.status IN ('shortlisted','interview_scheduled','offer','hired'))::int AS shortlisted
         FROM app.jobs j LEFT JOIN app.applications a ON a.job_id = j.id
        WHERE j.company_id = $1
        GROUP BY j.id
        ORDER BY j.created_at DESC, j.id
        LIMIT 200`,
      [companyId],
    );
  }

  job(jobId: string): Promise<{ id: string; company_id: string; title: string; status: string } | null> {
    return this.maybeOne('SELECT id, company_id, title, status::text AS status FROM app.jobs WHERE id = $1', [jobId]);
  }

  applicants(jobId: string): Promise<ApplicantRow[]> {
    return this.many<ApplicantRow>(
      `SELECT a.id, cd.full_name AS candidate_name, cd.city AS candidate_city, a.status::text AS status, a.submitted_at
         FROM app.applications a JOIN app.candidates cd ON cd.id = a.candidate_id
        WHERE a.job_id = $1 AND a.status <> 'draft'
        ORDER BY a.submitted_at DESC, a.id
        LIMIT 500`,
      [jobId],
    );
  }
}

export function registerAdminCompanyRoutes(app: Router, { db }: ModuleDeps): void {
  app.get('/admin/companies/:id/jobs', async (c) => {
    const claims = requireActor(c, 'admin');
    const id = idParam(c);
    const rows = await withSession(db, claims, (tx) => new AdminCompanyRepository(tx).jobs(id));
    return c.json(
      rows.map((r) => ({ ...r, published_at: r.published_at === null ? null : iso(r.published_at), created_at: iso(r.created_at) })),
    );
  });

  app.get('/admin/jobs/:id/applicants', async (c) => {
    const claims = requireActor(c, 'admin');
    const id = idParam(c);
    const out = await withSession(db, claims, async (tx) => {
      const repo = new AdminCompanyRepository(tx);
      const job = await repo.job(id);
      return job ? { job, applicants: await repo.applicants(id) } : null;
    });
    if (!out) throw fail('job_not_found');
    return c.json({ job: out.job, applicants: out.applicants.map((r) => ({ ...r, submitted_at: iso(r.submitted_at) })) });
  });
}
