import { z } from 'zod';
import { BaseRepository } from '../../db/base-repository.js';
import { withSession } from '../../db/session.js';
import { idParam, readBody, requireActor, type ModuleDeps } from '../../http/route-kit.js';
import { newRandomToken } from '../../shared/random-token.js';
import { StaffAccess } from '../../shared/staff-access.js';
import { sendSetupEmail } from '../../shared/setup-email.js';
import type { Router } from '../../types.js';
import { setupLink } from './organization.service.js';

const Invite = z
  .object({
    email: z.string().trim().toLowerCase().email().max(254),
    role: z.enum(['recruiter', 'dept_manager']),
    job_ids: z.array(z.string().uuid()).max(100).optional(),
  })
  .strict();

interface MemberRow {
  id: string;
  full_name: string;
  email: string;
  role: string;
  status: string;
  has_password: boolean;
}

/** All go through functions (migrations 028 and 030) that let only an owner act, and only on their own company. */
class TeamRepository extends BaseRepository {
  members(): Promise<MemberRow[]> {
    return this.many<MemberRow>('SELECT id, full_name, email, role, status, has_password FROM app.team_members()');
  }

  invite(email: string, role: string, jobs: string[], tokenHash: string): Promise<string> {
    return this.scalar<string>('SELECT app.invite_team_member($1, $2, $3::uuid[], $4) AS v', [email, role, jobs, tokenHash]);
  }

  async passwordLink(staffId: string, tokenHash: string): Promise<void> {
    await this.scalar('SELECT app.team_password_link($1, $2) AS v', [staffId, tokenHash]);
  }
}

/** /v1/company/team: the owner's people. */
export function registerTeamRoutes(app: Router, { db, webBaseUrl, mailer, log }: ModuleDeps): void {
  app.get('/company/team', async (c) => {
    const claims = requireActor(c, 'staff');
    const rows = await withSession(db, claims, async (tx) => {
      await new StaffAccess(tx).require('company_owner');
      return new TeamRepository(tx).members();
    });
    return c.json(
      rows.map((m) => ({
        id: m.id,
        name: m.full_name,
        email: m.email,
        role: m.role,
        status: m.status !== 'active' ? 'disabled' : m.has_password ? 'active' : 'invited',
      })),
    );
  });

  app.post('/company/team', async (c) => {
    const claims = requireActor(c, 'staff');
    const body = await readBody(c, Invite);
    const t = newRandomToken();
    const id = await withSession(db, claims, async (tx) => {
      await new StaffAccess(tx).require('company_owner');
      return new TeamRepository(tx).invite(body.email, body.role, body.job_ids ?? [], t.hash);
    });
    // The one-time link (72 hours) is emailed to the invited person; the owner also gets it, in case the email does not arrive.
    const link = setupLink(webBaseUrl, t.token);
    return c.json({ id, setup_link: link, emailed: await sendSetupEmail(mailer, log, body.email, { link }) }, 201);
  });

  // A forgotten password: a new one-time link for a member (never for an owner).
  app.post('/company/team/:id/setup-link', async (c) => {
    const claims = requireActor(c, 'staff');
    const id = idParam(c);
    const t = newRandomToken();
    const member = await withSession(db, claims, async (tx) => {
      await new StaffAccess(tx).require('company_owner');
      const team = new TeamRepository(tx);
      await team.passwordLink(id, t.hash);
      return (await team.members()).find((m) => m.id === id);
    });
    const link = setupLink(webBaseUrl, t.token);
    const emailed = member ? await sendSetupEmail(mailer, log, member.email, { name: member.full_name, link }) : false;
    return c.json({ setup_link: link, emailed }, 201);
  });
}
