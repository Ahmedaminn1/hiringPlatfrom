// The owner adds an employee, chooses what they may open, and the API holds them to it (migration 084).
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import type { PGlite } from '@electric-sql/pglite';
import { normalizePath } from '@hiring/contracts';
import { buildApp } from '../src/app.js';
import { ADMIN_PERMISSIONS, listedNeed } from '../src/shared/admin-permissions.js';
import { inject, makeTestDb, token, testClientIp, JWT_CFG, PEPPER } from './helpers.js';
import type { Router } from '../src/types.js';
import type { Email } from '../src/shared/mailer.js';

const OWNER = 'ad000000-0000-0000-0000-0000000000e1';
const NOBODY = 'f0000000-0000-0000-0000-00000000ffff';
let app: Router;
let raw: PGlite;
let owner: string;
const sent: Email[] = [];

const call = (method: string, url: string, bearer: string, payload?: unknown) =>
  inject(app, { method, url: `/v1${url}`, headers: bearer ? { authorization: `Bearer ${bearer}` } : {}, payload });

before(async () => {
  const t = await makeTestDb();
  raw = t.raw;
  app = buildApp({
    db: t.db,
    jwt: JWT_CFG,
    clientIp: testClientIp,
    otpPepper: PEPPER,
    webBaseUrl: 'https://jobs.test',
    mailer: { send: async (m: Email) => void sent.push(m) },
    sms: { async sendOtp() {}, async sendText() {} },
  });
  await raw.exec(
    `INSERT INTO app.admin_users(id,full_name,email,role) VALUES ('${OWNER}','Owner','owner@a.test','senior_admin')`,
  );
  owner = await token({ actor_kind: 'admin', sub: OWNER });
});

const add = async (email: string, permissions: string[]) => {
  const r = await call('POST', '/admin/team', owner, { full_name: 'Sara HR', email, department: 'HR', permissions });
  assert.equal(r.statusCode, 201);
  const { id, setup_link } = r.json() as { id: string; setup_link: string };
  return { id, secret: setup_link.split('/').pop()!, bearer: await token({ actor_kind: 'admin', sub: id }) };
};

test('every /v1/admin route has a rule or is meant for the owner only', () => {
  const OWNER_ONLY = new Set([
    'POST /v1/admin/staff/:id/setup-link',
    'POST /v1/admin/action-approvals',
    'POST /v1/admin/actions/:id/revert',
    'PATCH /v1/admin/settings',
    'POST /v1/admin/deletion-requests/:id/execute',
    'GET /v1/admin/team',
    'POST /v1/admin/team',
    'PUT /v1/admin/team/:id',
    'POST /v1/admin/team/:id/setup-link',
  ]);
  const routes = new Set<string>();
  for (const r of app.routes)
    if (r.method !== 'ALL' && r.path.startsWith('/v1/admin/')) routes.add(`${r.method} ${normalizePath(r.path)}`);
  const unlisted = [...routes].filter((key) => {
    const [method, path] = key.split(' ') as [string, string];
    const shape = path.replace(/\{[^}]+\}/g, ':id');
    return !OWNER_ONLY.has(`${method} ${shape}`) && listedNeed(method, path.replace(/\{[^}]+\}|:[a-z_]+/gi, 'x1')) === undefined;
  });
  assert.deepEqual(unlisted, []);
});

test('the database accepts exactly the permissions the API knows', () => {
  const sql = fs.readFileSync(new URL('../../../supabase/migrations/20270102000084_admin_permissions.sql', import.meta.url), 'utf8');
  const list = sql.match(/permissions <@ ARRAY\[([\s\S]*?)\]/)![1]!.match(/'[a-z.]+'/g)!.map((s) => s.slice(1, -1));
  assert.deepEqual(list, [...ADMIN_PERMISSIONS]);
});

test('a new employee opens only what was ticked, and a change applies to the same token', async () => {
  const hr = await add('sara@a.test', ['cvs.view']);
  const me = (await call('GET', '/admin/me', hr.bearer)).json();
  assert.deepEqual([me.department, me.permissions], ['HR', ['cvs.view']]);
  assert.equal((await call('GET', '/admin/cv-leads', hr.bearer)).statusCode, 200);
  for (const [method, url] of [
    ['GET', '/admin/companies'],
    ['GET', '/admin/applicants'],
    ['GET', '/admin/audit-log'],
    ['GET', '/admin/team'],
    ['PATCH', `/admin/cv-leads/${NOBODY}`],
    ['DELETE', `/admin/cv-leads/${NOBODY}`],
    ['PATCH', '/admin/settings'],
    ['GET', '/admin/no-such-page'],
  ] as const)
    assert.equal((await call(method, url, hr.bearer, method === 'GET' ? undefined : {})).statusCode, 403, `${method} ${url}`);

  const change = { full_name: 'Sara HR', permissions: ['companies.view'], active: true };
  assert.equal((await call('PUT', `/admin/team/${hr.id}`, owner, change)).statusCode, 204);
  assert.equal((await call('GET', '/admin/companies', hr.bearer)).statusCode, 200);
  assert.equal((await call('GET', '/admin/cv-leads', hr.bearer)).statusCode, 403);

  assert.equal((await call('PUT', `/admin/team/${hr.id}`, owner, { ...change, active: false })).statusCode, 204);
  assert.equal((await call('GET', '/admin/companies', hr.bearer)).statusCode, 401);
});

test('an employee cannot give themselves anything, even with every permission', async () => {
  const all = await add('all@a.test', [...ADMIN_PERMISSIONS]);
  const grab = { full_name: 'Me', permissions: [...ADMIN_PERMISSIONS], active: true };
  assert.equal((await call('PUT', `/admin/team/${all.id}`, all.bearer, grab)).statusCode, 403);
  assert.equal((await call('POST', '/admin/team', all.bearer, { full_name: 'Two', email: 'two@a.test', permissions: [] })).statusCode, 403);
  // and under the API, the table itself is closed to the application's database role
  const changed = await raw.transaction(async (t) => {
    await t.query('SET LOCAL ROLE app_user');
    await t.query("SELECT set_config('app.actor_kind','admin',true), set_config('app.user_id',$1,true)", [all.id]);
    return (await t.query("UPDATE app.admin_users SET role = 'senior_admin' WHERE id = $1 RETURNING id", [all.id])).rows.length;
  });
  assert.equal(changed, 0);
});

test('the owner account cannot be edited or disabled from the dashboard, and an email is used once', async () => {
  const change = { full_name: 'X Y', permissions: [], active: false };
  assert.equal((await call('PUT', `/admin/team/${OWNER}`, owner, change)).statusCode, 404);
  for (const email of ['owner@a.test', 'oa@a.test'])
    assert.equal((await call('POST', '/admin/team', owner, { full_name: 'Dup', email, permissions: [] })).statusCode, 409);
});

test('the company password link and stopping a company stay with the owner, whatever is ticked', async () => {
  const all = await add('most@a.test', [...ADMIN_PERMISSIONS]);
  assert.equal((await call('POST', `/admin/staff/${NOBODY}/setup-link`, all.bearer)).statusCode, 403);
  const stop = { action: 'suspend_company', target_type: 'company', target_id: NOBODY, reason_code: 'fraud_suspected' };
  assert.equal((await call('POST', '/admin/actions', all.bearer, stop)).statusCode, 403);
});

test('the password link is emailed to the address on the account, for a new person and for a new link', async () => {
  sent.length = 0;
  const hr = await add('mail@a.test', []);
  const again = (await call('POST', `/admin/team/${hr.id}/setup-link`, owner)).json() as { setup_link: string; emailed: boolean };
  assert.equal(again.emailed, true);
  assert.deepEqual(
    sent.map((m) => m.to),
    ['mail@a.test', 'mail@a.test'],
  );
  assert.ok(sent[1]!.text.includes(again.setup_link));
  assert.ok(sent[1]!.subject.includes('لوحة إدارة'));
});

test('the link sets a password once; a newer link replaces it', async () => {
  const hr = await add('link@a.test', ['cvs.view']);
  const password = 'a-long-password-1';
  const again = await call('POST', `/admin/team/${hr.id}/setup-link`, owner);
  const fresh = (again.json() as { setup_link: string }).setup_link.split('/').pop()!;
  assert.equal((await call('POST', '/auth/admin/password-setup', '', { token: hr.secret, password })).statusCode, 410);
  assert.equal((await call('POST', '/auth/admin/password-setup', '', { token: fresh, password })).statusCode, 204);
  assert.equal((await call('POST', '/auth/admin/password-setup', '', { token: fresh, password })).statusCode, 410);
  await raw.exec(`UPDATE app.platform_settings SET value = 'false' WHERE key = 'admin_totp_required'`);
  const login = await call('POST', '/auth/staff/login', '', { email: 'link@a.test', password });
  assert.equal(login.statusCode, 200);
  const team = (await call('GET', '/admin/team', owner)).json() as { email: string; has_password: boolean }[];
  assert.equal(team.find((m) => m.email === 'link@a.test')!.has_password, true);
});
