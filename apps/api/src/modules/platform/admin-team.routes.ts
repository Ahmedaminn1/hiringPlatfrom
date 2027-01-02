import { z } from 'zod';
import { BaseRepository } from '../../db/base-repository.js';
import { withSession } from '../../db/session.js';
import { idParam, readBody, requireActor, type ModuleDeps } from '../../http/route-kit.js';
import { ADMIN_PERMISSIONS } from '../../shared/admin-permissions.js';
import { newRandomToken } from '../../shared/random-token.js';
import { sendSetupEmail } from '../../shared/setup-email.js';
import type { Router } from '../../types.js';

const Name = z.string().trim().min(2).max(80);
const Department = z.string().trim().max(60);
const Permissions = z
  .array(z.enum(ADMIN_PERMISSIONS))
  .max(ADMIN_PERMISSIONS.length)
  .transform((p) => [...new Set(p)]);

const NewMember = z
  .object({ full_name: Name, email: z.string().trim().email().max(254), department: Department.default(''), permissions: Permissions })
  .strict();
const MemberChange = z
  .object({ full_name: Name, department: Department.default(''), permissions: Permissions, active: z.boolean() })
  .strict();

interface MemberRow {
  id: string;
  full_name: string;
  department: string;
  email: string;
  role: 'admin' | 'senior_admin';
  status: 'active' | 'disabled';
  permissions: string[];
  has_password: boolean;
  created_at: Date | string;
}

/** The team is kept by migration 084's functions, which all refuse anyone but a senior admin. */
class AdminTeamRepository extends BaseRepository {
  async me(): Promise<{ full_name: string; department: string; role: string; permissions: string[] }> {
    const rows = await this.many<{ full_name: string; department: string; role: string; permissions: string[] }>(
      'SELECT full_name, department, role::text AS role, permissions FROM app.admin_users WHERE id = app.current_user_id()',
    );
    return rows[0]!; // the session check has already required an active admin row
  }

  list(): Promise<MemberRow[]> {
    return this.many<MemberRow>(
      `SELECT id, full_name, department, email::text AS email, role::text AS role, status::text AS status, permissions, has_password, created_at
         FROM app.admin_team_list()`,
    );
  }

  add(i: z.infer<typeof NewMember>, hash: string): Promise<string> {
    return this.scalar<string>('SELECT app.admin_team_add($1, $2, $3, $4::text[], $5) AS v', [
      i.full_name,
      i.email,
      i.department,
      i.permissions,
      hash,
    ]);
  }

  async update(id: string, i: z.infer<typeof MemberChange>): Promise<void> {
    await this.exec('SELECT app.admin_team_update($1, $2, $3, $4::text[], $5)', [id, i.full_name, i.department, i.permissions, i.active]);
  }

  link(id: string, hash: string): Promise<Date | string> {
    return this.scalar('SELECT app.admin_team_link($1, $2) AS v', [id, hash]);
  }
}

export function registerAdminTeamRoutes(app: Router, { db, webBaseUrl, mailer, log }: ModuleDeps): void {
  // The link is emailed to the person, and returned once to the owner in case the email does not arrive; only its hash is kept.
  const link = (token: string) => `${webBaseUrl}/admin/set-password/${token}`;

  app.get('/admin/me', async (c) => {
    const claims = requireActor(c, 'admin');
    return c.json(await withSession(db, claims, (tx) => new AdminTeamRepository(tx).me()));
  });

  app.get('/admin/team', async (c) => {
    const claims = requireActor(c, 'admin');
    const rows = await withSession(db, claims, (tx) => new AdminTeamRepository(tx).list());
    return c.json(rows.map((r) => ({ ...r, created_at: new Date(r.created_at).toISOString() })));
  });

  app.post('/admin/team', async (c) => {
    const claims = requireActor(c, 'admin');
    const body = await readBody(c, NewMember);
    const t = newRandomToken();
    const id = await withSession(db, claims, (tx) => new AdminTeamRepository(tx).add(body, t.hash));
    // After the commit: the account exists even if the email does not go out.
    const invite = { name: body.full_name, link: link(t.token), admin: true };
    return c.json({ id, setup_link: invite.link, emailed: await sendSetupEmail(mailer, log, body.email, invite) }, 201);
  });

  app.put('/admin/team/:id', async (c) => {
    const claims = requireActor(c, 'admin');
    const id = idParam(c);
    const body = await readBody(c, MemberChange);
    await withSession(db, claims, (tx) => new AdminTeamRepository(tx).update(id, body));
    return c.body(null, 204);
  });

  app.post('/admin/team/:id/setup-link', async (c) => {
    const claims = requireActor(c, 'admin');
    const id = idParam(c);
    const t = newRandomToken();
    const { expires, member } = await withSession(db, claims, async (tx) => {
      const repo = new AdminTeamRepository(tx);
      // the link function refuses an unknown or disabled account first
      return { expires: await repo.link(id, t.hash), member: (await repo.list()).find((m) => m.id === id)! };
    });
    const invite = { name: member.full_name, link: link(t.token), admin: true };
    const emailed = await sendSetupEmail(mailer, log, member.email, invite);
    return c.json({ setup_link: invite.link, setup_link_expires_at: new Date(expires).toISOString(), emailed }, 201);
  });
}
