import { z } from 'zod';
import { BaseRepository } from '../../db/base-repository.js';
import { withSession } from '../../db/session.js';
import { fail } from '../../http/errors/index.js';
import { idParam, readBody, readQuery, requireActor, type ModuleDeps } from '../../http/route-kit.js';
import { SPELLING } from '../../shared/spelling.js';
import type { Router } from '../../types.js';

const SearchQuery = z.object({ q: z.string().trim().max(100).optional() }).strict();

const ListedBody = z.object({ hidden: z.boolean() }).strict();
const JobsQuery = SearchQuery.extend({ company: z.string().uuid().optional() });
const ApplicantsQuery = SearchQuery.extend({ hidden: z.enum(['1']).optional() });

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

interface ListedJobRow {
  id: string;
  company_id: string;
  company_name: string;
  title: string;
  city: string;
  status: string;
  created_at: Date | string;
  applicants: number;
  has_logo: boolean;
}

interface ApplicantRow {
  id: string;
  candidate_id: string;
  candidate_name: string;
  candidate_city: string | null;
  status: string;
  submitted_at: Date | string;
}

interface PersonRow {
  id: string;
  full_name: string;
  city: string | null;
  applications_count: number;
  last_applied_at: Date | string;
}

interface PersonApplicationRow {
  id: string;
  job_id: string;
  job_title: string;
  company_id: string;
  company_name: string;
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

  /** Every company's jobs, newest first. The search runs here so that it reaches past the rows the list shows. */
  allJobs(q: string | null, company: string | null): Promise<ListedJobRow[]> {
    return this.many<ListedJobRow>(
      `SELECT j.id, j.company_id, co.name AS company_name, j.title, j.city, j.status::text AS status, j.created_at,
              count(a.id) FILTER (WHERE a.status <> 'draft')::int AS applicants,
              EXISTS (SELECT 1 FROM app.admin_company_logo(co.id)) AS has_logo
         FROM app.jobs j JOIN app.companies co ON co.id = j.company_id
         LEFT JOIN app.applications a ON a.job_id = j.id
        WHERE NOT EXISTS (SELECT 1 FROM app.admin_hidden h WHERE h.kind = 'company' AND h.target_id = co.id)
          AND ($4::uuid IS NULL OR co.id = $4)
          AND ($1::text IS NULL OR strpos(translate(lower(j.title), $2, $3), translate(lower($1), $2, $3)) > 0
           OR strpos(translate(lower(co.name), $2, $3), translate(lower($1), $2, $3)) > 0)
        GROUP BY j.id, co.id
        ORDER BY j.created_at DESC, j.id
        LIMIT 200`,
      [q, SPELLING.from, SPELLING.to, company],
    );
  }

  logo(companyId: string): Promise<{ storage_key: string } | null> {
    return this.maybeOne('SELECT storage_key FROM app.admin_company_logo($1)', [companyId]);
  }

  job(jobId: string): Promise<{ id: string; company_id: string; title: string; status: string } | null> {
    return this.maybeOne('SELECT id, company_id, title, status::text AS status FROM app.jobs WHERE id = $1', [jobId]);
  }

  people(q: string | null, hidden: boolean): Promise<PersonRow[]> {
    return this.many<PersonRow>(
      `SELECT cd.id, cd.full_name, cd.city, count(a.id)::int AS applications_count, max(a.submitted_at) AS last_applied_at
         FROM app.candidates cd JOIN app.applications a ON a.candidate_id = cd.id AND a.status <> 'draft'
        WHERE cd.anonymized_at IS NULL AND ($1::text IS NULL OR cd.full_name ILIKE '%' || $1 || '%')
          AND EXISTS (SELECT 1 FROM app.admin_hidden h WHERE h.kind = 'candidate' AND h.target_id = cd.id) = $2
        GROUP BY cd.id
        ORDER BY max(a.submitted_at) DESC, cd.id
        LIMIT 200`,
      [q, hidden],
    );
  }

  person(id: string): Promise<{ id: string; full_name: string; city: string | null; job_search_status: string | null } | null> {
    return this.maybeOne('SELECT id, full_name, city, job_search_status FROM app.candidates WHERE id = $1 AND anonymized_at IS NULL', [id]);
  }

  personFacts(id: string): Promise<{ id: string; fact_type: string; value: Record<string, unknown> }[]> {
    return this.many(
      `SELECT id, fact_type::text AS fact_type, value FROM app.profile_facts
        WHERE candidate_id = $1 AND status IN ('candidate_confirmed', 'candidate_corrected', 'verified')
        ORDER BY fact_type, fact_date DESC NULLS LAST, id`,
      [id],
    );
  }

  personApplications(id: string): Promise<PersonApplicationRow[]> {
    return this.many<PersonApplicationRow>(
      `SELECT a.id, j.id AS job_id, j.title AS job_title, co.id AS company_id, co.name AS company_name, a.status::text AS status, a.submitted_at
         FROM app.applications a JOIN app.jobs j ON j.id = a.job_id JOIN app.companies co ON co.id = a.company_id
        WHERE a.candidate_id = $1 AND a.status <> 'draft'
        ORDER BY a.submitted_at DESC, a.id`,
      [id],
    );
  }

  /** Phone and email are not readable columns: this definer function is the only way, and it audits each read. */
  contact(id: string): Promise<{ phone_e164: string; email: string | null } | null> {
    return this.maybeOne('SELECT phone_e164, email FROM app.admin_candidate_contact($1)', [id]);
  }

  /** Takes a company or an applicant off the admin's list, or puts it back. Nothing else reads this, and no row is removed. */
  async setHidden(kind: 'company' | 'candidate', id: string, hidden: boolean, adminId: string): Promise<boolean> {
    const table = kind === 'company' ? 'app.companies' : 'app.candidates';
    if (!(await this.maybeOne(`SELECT id FROM ${table} WHERE id = $1`, [id]))) return false;
    const changed = hidden
      ? await this.many(
          `INSERT INTO app.admin_hidden(kind, target_id, hidden_by) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING RETURNING target_id`,
          [kind, id, adminId],
        )
      : await this.many('DELETE FROM app.admin_hidden WHERE kind = $1 AND target_id = $2 RETURNING target_id', [kind, id]);
    if (changed.length > 0)
      await this.many(`INSERT INTO app.audit_log(actor_kind, actor_id, action, entity_type, entity_id) VALUES ('admin', $1, $2, $3, $4)`, [
        adminId,
        `${kind}.${hidden ? 'hide' : 'restore'}`,
        kind,
        id,
      ]);
    return true;
  }

  applicants(jobId: string): Promise<ApplicantRow[]> {
    return this.many<ApplicantRow>(
      `SELECT a.id, a.candidate_id, cd.full_name AS candidate_name, cd.city AS candidate_city, a.status::text AS status, a.submitted_at
         FROM app.applications a JOIN app.candidates cd ON cd.id = a.candidate_id
        WHERE a.job_id = $1 AND a.status <> 'draft'
        ORDER BY a.submitted_at DESC, a.id
        LIMIT 500`,
      [jobId],
    );
  }
}

export function registerAdminCompanyRoutes(app: Router, { db, files }: ModuleDeps): void {
  app.get('/admin/companies/:id/jobs', async (c) => {
    const claims = requireActor(c, 'admin');
    const id = idParam(c);
    const rows = await withSession(db, claims, (tx) => new AdminCompanyRepository(tx).jobs(id));
    return c.json(
      rows.map((r) => ({ ...r, published_at: r.published_at === null ? null : iso(r.published_at), created_at: iso(r.created_at) })),
    );
  });

  app.get('/admin/companies/:id/logo', async (c) => {
    const claims = requireActor(c, 'admin');
    const id = idParam(c);
    const row = await withSession(db, claims, (tx) => new AdminCompanyRepository(tx).logo(id));
    if (!row) throw fail('not_found');
    if (!files) throw fail('files_unavailable');
    const file = await files.get(row.storage_key);
    if (!file) throw fail('not_found');
    return c.body(file.bytes, 200, {
      'content-type': file.contentType,
      'x-content-type-options': 'nosniff',
      'content-security-policy': "default-src 'none'; sandbox",
      'cache-control': 'private, no-cache',
    });
  });

  app.get('/admin/jobs', async (c) => {
    const claims = requireActor(c, 'admin');
    const q = readQuery(c, JobsQuery);
    const rows = await withSession(db, claims, (tx) => new AdminCompanyRepository(tx).allJobs(q.q || null, q.company ?? null));
    return c.json(rows.map((r) => ({ ...r, created_at: iso(r.created_at) })));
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

  for (const [path, kind, missing] of [
    ['companies', 'company', 'company_not_found'],
    ['applicants', 'candidate', 'candidate_not_found'],
  ] as const)
    app.post(`/admin/${path}/:id/listed`, async (c) => {
      const claims = requireActor(c, 'admin');
      const id = idParam(c);
      const { hidden } = await readBody(c, ListedBody);
      const found = await withSession(db, claims, (tx) => new AdminCompanyRepository(tx).setHidden(kind, id, hidden, claims.sub));
      if (!found) throw fail(missing);
      return c.body(null, 204);
    });

  app.get('/admin/applicants', async (c) => {
    const claims = requireActor(c, 'admin');
    const q = readQuery(c, ApplicantsQuery);
    const rows = await withSession(db, claims, (tx) => new AdminCompanyRepository(tx).people(q.q || null, q.hidden === '1'));
    return c.json(rows.map((r) => ({ ...r, last_applied_at: iso(r.last_applied_at) })));
  });

  app.get('/admin/applicants/:id', async (c) => {
    const claims = requireActor(c, 'admin');
    const id = idParam(c);
    const out = await withSession(db, claims, async (tx) => {
      const repo = new AdminCompanyRepository(tx);
      const candidate = await repo.person(id);
      if (!candidate) return null;
      const contact = await repo.contact(id);
      return { candidate, contact, facts: await repo.personFacts(id), applications: await repo.personApplications(id) };
    });
    if (!out) throw fail('candidate_not_found');
    return c.json({ ...out, applications: out.applications.map((r) => ({ ...r, submitted_at: iso(r.submitted_at) })) });
  });
}
