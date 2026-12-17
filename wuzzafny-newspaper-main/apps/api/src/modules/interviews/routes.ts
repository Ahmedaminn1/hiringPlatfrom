import { withSession } from '../../db/session.js';
import { idParam, readBody, requireActor, type ModuleDeps } from '../../http/route-kit.js';
import type { Router } from '../../types.js';
import { InterviewService } from './interview.service.js';
import { hashFromPath } from './link-token.js';
import { AbsenceResponseInput, AttendanceInput, CancelInput, LinkActionInput, ProposeInput } from './schemas.js';

/** No message goes out: the candidate finds the interview (and any absence reply) in their own profile. */
export type SmsOutcome = 'in_app';

/** The company's side: propose, list, cancel, attendance (owner and recruiter; a department manager may only read). */
export function registerCompanyInterviewRoutes(app: Router, deps: ModuleDeps): void {
  const { db } = deps;

  app.post('/company/applications/:id/interviews', async (c) => {
    const claims = requireActor(c, 'staff');
    const id = idParam(c);
    const input = await readBody(c, ProposeInput);
    const r = await withSession(db, claims, (tx) => InterviewService.for(tx).propose(id, input));
    return c.json(
      { interview_id: r.interview_id, status: 'proposed', link_expires_at: r.link_expires_at, sms: 'in_app' as SmsOutcome },
      201,
    );
  });

  app.get('/company/applications/:id/interviews', async (c) => {
    const claims = requireActor(c, 'staff');
    const id = idParam(c);
    return c.json(await withSession(db, claims, (tx) => InterviewService.for(tx).list(id)));
  });

  app.post('/company/interviews/:id/cancel', async (c) => {
    const claims = requireActor(c, 'staff');
    const id = idParam(c);
    const input = await readBody(c, CancelInput);
    await withSession(db, claims, (tx) => InterviewService.for(tx).cancel(id, input));
    return c.json({ interview_id: id, status: 'cancelled_by_company', sms: 'in_app' as SmsOutcome });
  });

  app.post('/company/interviews/:id/attendance', async (c) => {
    const claims = requireActor(c, 'staff');
    const id = idParam(c);
    const input = await readBody(c, AttendanceInput);
    const r = await withSession(db, claims, (tx) => InterviewService.for(tx).markAttendance(id, input));
    return c.json({
      interview_id: id,
      status: input.attended ? 'attended' : 'no_show',
      response_due_at: r.response_due_at,
      sms: 'in_app' as SmsOutcome,
    });
  });
}

/** The candidate's SMS links. Public (PUBLIC_ROUTES): the token in the path is the only credential, and any bad token is 410. */
export function registerInterviewLinkRoutes(app: Router, { db }: ModuleDeps): void {
  app.get('/links/interviews/:token', async (c) => {
    const hash = hashFromPath(c.req.param('token'));
    return c.json(await withSession(db, null, (tx) => InterviewService.for(tx).linkView(hash)));
  });

  app.post('/links/interviews/:token/actions', async (c) => {
    const hash = hashFromPath(c.req.param('token'));
    const input = await readBody(c, LinkActionInput);
    return c.json(await withSession(db, null, (tx) => InterviewService.for(tx).actOnLink(hash, input)));
  });

  /** The signed-in candidate's own interviews, answered from their profile (no link needed). */
  app.get('/me/interviews', async (c) => {
    const claims = requireActor(c, 'candidate');
    return c.json(await withSession(db, claims, (tx) => InterviewService.for(tx).mine()));
  });

  app.post('/me/interviews/:id/actions', async (c) => {
    const claims = requireActor(c, 'candidate');
    const id = idParam(c);
    const input = await readBody(c, LinkActionInput);
    return c.json(await withSession(db, claims, (tx) => InterviewService.for(tx).actMine(id, input)));
  });

  app.get('/me/absences', async (c) => {
    const claims = requireActor(c, 'candidate');
    return c.json(await withSession(db, claims, (tx) => InterviewService.for(tx).myAbsences()));
  });

  app.post('/me/absences/:id/response', async (c) => {
    const claims = requireActor(c, 'candidate');
    const id = idParam(c);
    const input = await readBody(c, AbsenceResponseInput);
    return c.json(await withSession(db, claims, (tx) => InterviewService.for(tx).respondMyAbsence(id, input)));
  });

  app.get('/links/absences/:token', async (c) => {
    const hash = hashFromPath(c.req.param('token'));
    return c.json(await withSession(db, null, (tx) => InterviewService.for(tx).absenceView(hash)));
  });

  app.post('/links/absences/:token/response', async (c) => {
    const hash = hashFromPath(c.req.param('token'));
    const input = await readBody(c, AbsenceResponseInput);
    return c.json(await withSession(db, null, (tx) => InterviewService.for(tx).respondToAbsence(hash, input)));
  });
}
