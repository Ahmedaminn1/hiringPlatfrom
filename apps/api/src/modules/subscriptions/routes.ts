import { withSession } from '../../db/session.js';
import { fail, forbidden } from '../../http/errors/index.js';
import { idParam, readBody, requireActor, type ModuleDeps } from '../../http/route-kit.js';
import type { Router } from '../../types.js';
import { StaffAccess } from '../../shared/staff-access.js';
import { PlanRepository } from './plan.repository.js';
import { AssignPlanInput, ManualPaymentInput, PlanInput, TrialInput } from './schemas.js';
import { SubscriptionService } from './subscription.service.js';

export function registerSubscriptionRoutes(app: Router, { db }: ModuleDeps): void {
  // Public: the plans on offer.
  app.get('/plans', async (c) => c.json(await withSession(db, null, (tx) => new PlanRepository(tx).activePlans())));

  // The company owner's own subscription. The company comes from the token only; the role from the database.
  app.get('/employer/subscription', async (c) => {
    const claims = requireActor(c, 'staff');
    return c.json(
      await withSession(db, claims, async (tx) => {
        await new StaffAccess(tx).require('company_owner');
        const repo = new PlanRepository(tx);
        const row = await repo.currentSubscription();
        const usage = await repo.usage(null);
        if (!row) throw forbidden();
        // The spec's Subscription: the plan and its limits nested, then the live status of the subscription.
        const { status, founding_partner, current_period_end, cancelled_at, payment_method, ...plan } = row;
        return {
          plan,
          status,
          founding_partner,
          current_period_end,
          cancelled_at,
          payment_method,
          usage: { job_posts: usage?.job_posts_used ?? 0, cvs: usage?.cvs_used ?? 0 },
        };
      }),
    );
  });

  // Stop renewing; the subscription keeps working until the end of the period.
  app.post('/employer/subscription/cancel', async (c) => {
    const claims = requireActor(c, 'staff');
    await withSession(db, claims, (tx) => SubscriptionService.for(tx).cancel());
    return c.body(null, 204);
  });

  // Admin: a trial (14 days, or 60 for a founding partner) and manual payments (Fawry / wallet, checked by a person).
  app.post('/admin/companies/:id/subscription/trial', async (c) => {
    const claims = requireActor(c, 'admin');
    const id = idParam(c);
    const input = await readBody(c, TrialInput);
    await withSession(db, claims, (tx) => SubscriptionService.for(tx).startTrial(id, input));
    return c.body(null, 204);
  });

  app.post('/admin/companies/:id/subscription/payments', async (c) => {
    const claims = requireActor(c, 'admin');
    const id = idParam(c);
    const input = await readBody(c, ManualPaymentInput);
    return c.json(await withSession(db, claims, (tx) => SubscriptionService.for(tx).recordManualPayment(id, input)));
  });

  // Admin: the plans, and which plan a company is on. The database functions check that the caller is an active admin.
  app.get('/admin/plans', async (c) => {
    const claims = requireActor(c, 'admin');
    return c.json(await withSession(db, claims, (tx) => new PlanRepository(tx).allPlans()));
  });

  app.post('/admin/plans', async (c) => {
    const claims = requireActor(c, 'admin');
    const input = await readBody(c, PlanInput);
    const code = await withSession(db, claims, (tx) => new PlanRepository(tx).save(null, input));
    return c.json({ code }, 201);
  });

  app.put('/admin/plans/:code', async (c) => {
    const claims = requireActor(c, 'admin');
    const code = c.req.param('code') ?? '';
    const input = await readBody(c, PlanInput);
    if (!/^[a-z0-9_]{2,40}$/.test(code)) throw fail('plan_not_found');
    await withSession(db, claims, (tx) => new PlanRepository(tx).save(code, input));
    return c.body(null, 204);
  });

  app.get('/admin/companies/:id/plan', async (c) => {
    const claims = requireActor(c, 'admin');
    const id = idParam(c);
    const u = await withSession(db, claims, (tx) => new PlanRepository(tx).usage(id));
    if (!u) throw fail('company_not_found');
    return c.json(u);
  });

  app.put('/admin/companies/:id/plan', async (c) => {
    const claims = requireActor(c, 'admin');
    const id = idParam(c);
    const { plan } = await readBody(c, AssignPlanInput);
    const end = await withSession(db, claims, (tx) => new PlanRepository(tx).assign(id, plan));
    return c.json({ current_period_end: new Date(end).toISOString() });
  });
}
