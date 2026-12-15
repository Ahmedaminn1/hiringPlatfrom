import { z } from 'zod';
import { unsubscribeSignatureValid } from '../../jobs/job-alerts.js';
import { withSession } from '../../db/session.js';
import { fail } from '../../http/errors/index.js';
import { readBody, requireActor, type ModuleDeps } from '../../http/route-kit.js';
import { Id } from '../../shared/schemas.js';
import type { Router } from '../../types.js';

const PrefsBody = z.object({ categories: z.array(z.string().regex(/^[a-z_]{1,40}$/)).max(12) });
const UnsubscribeBody = z.object({ c: Id, s: z.string().regex(/^[0-9a-f]{64}$/) });

/** Job alerts by email: the candidate's fields (the consent itself is the ordinary /v1/me/consents), and the public unsubscribe link. */
export function registerJobAlertRoutes(app: Router, { db, alertsSecret }: ModuleDeps): void {
  app.get('/me/job-alerts', async (c) => {
    const claims = requireActor(c, 'candidate');
    return c.json(
      await withSession(db, claims, async (tx) => (await tx.query<{ v: unknown }>('SELECT app.my_job_alert_prefs() AS v')).rows[0]!.v),
    );
  });

  app.put('/me/job-alerts', async (c) => {
    const claims = requireActor(c, 'candidate');
    const body = await readBody(c, PrefsBody);
    return c.json(
      await withSession(
        db,
        claims,
        async (tx) => (await tx.query<{ v: unknown }>('SELECT app.my_job_alert_prefs_set($1::text[]) AS v', [body.categories])).rows[0]!.v,
      ),
    );
  });

  /** POST /v1/public/job-alerts/unsubscribe: the signed link from the email. A wrong signature is a plain 404. */
  app.post('/public/job-alerts/unsubscribe', async (c) => {
    const body = await readBody(c, UnsubscribeBody);
    if (!alertsSecret || !(await unsubscribeSignatureValid(alertsSecret, body.c, body.s))) throw fail('not_found');
    await withSession(db, null, (tx) => tx.query('SELECT app.job_alert_unsubscribe($1)', [body.c]));
    return c.json({ unsubscribed: true });
  });
}
