import { withSession } from '../../db/session.js';
import { fail } from '../../http/errors/index.js';
import { idParam, readBody, readQuery, requireActor, type ModuleDeps } from '../../http/route-kit.js';
import type { Router } from '../../types.js';
import { CompanyApplicationService } from './company-application.service.js';
import { ApplicantsQuery, BulkStageInput, DecisionInput, StageInput } from './schemas.js';

/** The company's side of applications: staff of the company in the token (docs/phase-3/BATCH-3-APPLICANTS.md). */
export function registerCompanyApplicationRoutes(app: Router, { db, files }: ModuleDeps): void {
  app.get('/company/jobs/:id/applications', async (c) => {
    const claims = requireActor(c, 'staff');
    const id = idParam(c);
    const q = readQuery(c, ApplicantsQuery);
    return c.json(await withSession(db, claims, (tx) => CompanyApplicationService.for(tx).list(id, q)));
  });

  app.get('/company/jobs/:id/shortlist', async (c) => {
    const claims = requireActor(c, 'staff');
    const id = idParam(c);
    return c.json(await withSession(db, claims, (tx) => CompanyApplicationService.for(tx).shortlist(id)));
  });

  app.get('/company/applications/:id', async (c) => {
    const claims = requireActor(c, 'staff');
    const id = idParam(c);
    return c.json(await withSession(db, claims, (tx) => CompanyApplicationService.for(tx).detail(id)));
  });

  app.get('/company/applications/:id/photo', async (c) => {
    const claims = requireActor(c, 'staff');
    const id = idParam(c);
    if (!files) throw fail('files_unavailable');
    const key = await withSession(db, claims, (tx) => CompanyApplicationService.for(tx).photo(id));
    const file = await files.get(key);
    if (!file) throw fail('not_found');
    return c.body(file.bytes, 200, {
      'content-type': file.contentType,
      'x-content-type-options': 'nosniff',
      'content-security-policy': "default-src 'none'; sandbox",
      'cache-control': 'private, no-cache',
    });
  });

  app.post('/company/applications/:id/stage', async (c) => {
    const claims = requireActor(c, 'staff');
    const id = idParam(c);
    const input = await readBody(c, StageInput);
    return c.json(await withSession(db, claims, (tx) => CompanyApplicationService.for(tx).changeStage(id, input)));
  });

  app.post('/company/applications/:id/decision', async (c) => {
    const claims = requireActor(c, 'staff');
    const id = idParam(c);
    const input = await readBody(c, DecisionInput);
    return c.json(await withSession(db, claims, (tx) => CompanyApplicationService.for(tx).recordDecision(id, input)));
  });

  app.post('/company/applications/bulk-stage', async (c) => {
    const claims = requireActor(c, 'staff');
    const input = await readBody(c, BulkStageInput);
    return c.json(await withSession(db, claims, (tx) => CompanyApplicationService.for(tx).bulkChangeStage(input)));
  });

  app.post('/company/applications/bulk-stage/:id/undo', async (c) => {
    const claims = requireActor(c, 'staff');
    const id = idParam(c);
    return c.json(await withSession(db, claims, (tx) => CompanyApplicationService.for(tx).undoBulkStage(id)));
  });

  app.post('/company/applications/:id/contact', async (c) => {
    const claims = requireActor(c, 'staff');
    const id = idParam(c);
    return c.json(await withSession(db, claims, (tx) => CompanyApplicationService.for(tx).unlockContact(id)));
  });

  app.get('/company/rejection-reasons', async (c) => {
    const claims = requireActor(c, 'staff');
    return c.json(await withSession(db, claims, (tx) => CompanyApplicationService.for(tx).rejectionReasons()));
  });
}
