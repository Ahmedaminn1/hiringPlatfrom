import { withSession } from '../../db/session.js';
import { idParam, readBody, requireActor, type ModuleDeps } from '../../http/route-kit.js';
import type { Router } from '../../types.js';
import { FactAction, FactCreate, ProfileUpdate } from './profile.schemas.js';
import { ProfileService } from './profile.service.js';

/** /v1/me/profile and /v1/me/facts/:id: the candidate's own profile. */
export function registerProfileRoutes(app: Router, { db }: ModuleDeps): void {
  app.get('/me/profile', async (c) => {
    const claims = requireActor(c, 'candidate');
    return c.json(await withSession(db, claims, (tx) => ProfileService.for(tx).get()));
  });

  app.patch('/me/profile', async (c) => {
    const claims = requireActor(c, 'candidate');
    const body = await readBody(c, ProfileUpdate);
    return c.json(await withSession(db, claims, (tx) => ProfileService.for(tx).update(body)));
  });

  app.post('/me/facts', async (c) => {
    const claims = requireActor(c, 'candidate');
    const body = await readBody(c, FactCreate);
    return c.json(await withSession(db, claims, (tx) => ProfileService.for(tx).addFact(body)), 201);
  });

  app.patch('/me/facts/:id', async (c) => {
    const claims = requireActor(c, 'candidate');
    const id = idParam(c);
    const body = await readBody(c, FactAction);
    return c.json(await withSession(db, claims, (tx) => ProfileService.for(tx).factAction(id, body)));
  });
}
