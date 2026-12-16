import { z } from 'zod';
import { withSession } from '../../db/session.js';
import { idParam, readQuery, requireActor, type ModuleDeps } from '../../http/route-kit.js';
import type { Router } from '../../types.js';

interface SavedRow {
  job_id: string;
  slug: string;
  title: string;
  company_name: string | null;
  city: string;
  employment_type: string;
  expires_at: Date | string | null;
  saved_at: Date | string;
  listed: boolean;
}

const IdsQuery = z.object({
  ids: z
    .string()
    .max(40 * 50)
    .optional(),
});

/** Saved jobs: the candidate's own list. Every call reads or writes through the functions of migration 042. */
export function registerSavedJobRoutes(app: Router, { db }: ModuleDeps): void {
  app.get('/me/saved-jobs', async (c) => {
    const claims = requireActor(c, 'candidate');
    const rows = await withSession(
      db,
      claims,
      async (tx) =>
        (
          await tx.query<SavedRow>(
            'SELECT job_id, slug, title, company_name, city, employment_type, expires_at, saved_at, listed FROM app.my_saved_jobs()',
          )
        ).rows,
    );
    return c.json({
      items: rows.map((r) => ({
        id: r.job_id,
        slug: r.slug,
        title: r.title,
        company_name: r.company_name,
        city: r.city,
        employment_type: r.employment_type,
        expires_at: r.expires_at === null ? null : new Date(r.expires_at).toISOString(),
        saved_at: new Date(r.saved_at).toISOString(),
        listed: r.listed,
      })),
    });
  });

  /** GET /v1/me/saved-jobs/ids?ids=a,b,c: which of these jobs the candidate saved (for the button state on a page of jobs). */
  app.get('/me/saved-jobs/ids', async (c) => {
    const claims = requireActor(c, 'candidate');
    const q = readQuery(c, IdsQuery);
    const ids = (q.ids ?? '')
      .split(',')
      .filter((x) => z.string().uuid().safeParse(x).success)
      .slice(0, 50);
    if (ids.length === 0) return c.json({ ids: [] });
    const rows = await withSession(
      db,
      claims,
      async (tx) => (await tx.query<{ job_id: string }>('SELECT job_id FROM app.my_saved_job_ids($1::uuid[])', [ids])).rows,
    );
    return c.json({ ids: rows.map((r) => r.job_id) });
  });

  app.put('/me/saved-jobs/:id', async (c) => {
    const claims = requireActor(c, 'candidate');
    const id = idParam(c);
    await withSession(db, claims, (tx) => tx.query('SELECT app.save_job($1)', [id]));
    return c.json({ saved: true });
  });

  app.delete('/me/saved-jobs/:id', async (c) => {
    const claims = requireActor(c, 'candidate');
    const id = idParam(c);
    await withSession(db, claims, (tx) => tx.query('SELECT app.unsave_job($1)', [id]));
    return c.json({ saved: false });
  });
}
