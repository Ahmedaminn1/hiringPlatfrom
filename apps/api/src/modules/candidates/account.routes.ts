import { z } from 'zod';
import { hashPassword } from '../../auth/password.js';
import { BaseRepository } from '../../db/base-repository.js';
import { withSession } from '../../db/session.js';
import { readBody, requireActor, type ModuleDeps } from '../../http/route-kit.js';
import type { Router } from '../../types.js';

interface AccountRow {
  has_account: boolean;
  full_name: string;
  email: string | null;
  phone_e164: string;
}

/** What a candidate typed to make the account (or to set a new password after a code). 8 characters at least. */
const AccountBody = z
  .object({
    full_name: z.string().trim().min(2).max(100),
    email: z.string().trim().toLowerCase().email().max(254),
    password: z.string().min(8).max(256),
  })
  .strict();

class AccountRepository extends BaseRepository {
  mine(): Promise<AccountRow | null> {
    return this.maybeOne<AccountRow>('SELECT has_account, full_name, email, phone_e164 FROM app.candidate_account()');
  }

  async set(fullName: string, email: string, passwordHash: string): Promise<void> {
    await this.exec('SELECT app.candidate_account_set($1, $2, $3)', [fullName, email, passwordHash]);
  }
}

const view = (a: AccountRow | null) =>
  a
    ? { has_account: a.has_account, full_name: a.full_name || null, email: a.email, phone_e164: a.phone_e164 }
    : { has_account: false, full_name: null, email: null, phone_e164: null };

/** The candidate's own account: whether it exists yet, and making it (migration 033). Sign-in itself is /auth/candidate/login. */
export function registerAccountRoutes(app: Router, { db }: ModuleDeps): void {
  app.get('/me/account', async (c) => {
    const claims = requireActor(c, 'candidate');
    return c.json(view(await withSession(db, claims, (tx) => new AccountRepository(tx).mine())));
  });

  app.put('/me/account', async (c) => {
    const claims = requireActor(c, 'candidate');
    const body = await readBody(c, AccountBody);
    // The slow hash is made before the transaction, so it never holds a database connection.
    const hash = await hashPassword(body.password);
    return c.json(
      await withSession(db, claims, async (tx) => {
        const repo = new AccountRepository(tx);
        await repo.set(body.full_name, body.email, hash);
        return view(await repo.mine());
      }),
    );
  });
}
