// The trash on the admin lists hides a company or an applicant (migration 082). Every row stays, and it can be put back.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import type { PGlite } from '@electric-sql/pglite';
import { buildApp } from '../src/app.js';
import { inject, makeTestDb, staffToken, token, testClientIp, JWT_CFG, PEPPER, A, OWNER_A, CAND } from './helpers.js';
import type { Router } from '../src/types.js';

const PLAIN = 'ad000000-0000-0000-0000-0000000000d1';
const JOB = 'a2000000-0000-0000-0000-0000000000d1';
const UNKNOWN = 'f0000000-0000-0000-0000-00000000ffff';

let app: Router;
let raw: PGlite;
const tokens: Record<string, string> = {};

const call = (method: string, url: string, who: string, payload?: unknown) =>
  inject(app, { method, url: `/v1${url}`, headers: { authorization: `Bearer ${tokens[who]}` }, payload });
const ids = async (url: string) => (await call('GET', url, 'admin')).json().map((x: { id: string }) => x.id);
const count = async (sql: string) => Number((await raw.query<{ n: number }>(`SELECT count(*)::int AS n FROM ${sql}`)).rows[0]?.n);

before(async () => {
  const t = await makeTestDb();
  raw = t.raw;
  app = buildApp({
    db: t.db,
    jwt: JWT_CFG,
    clientIp: testClientIp,
    otpPepper: PEPPER,
    webBaseUrl: 'https://jobs.test',
    sms: { async sendOtp() {}, async sendText() {} },
  });
  await raw.exec(`
    INSERT INTO app.admin_users(id,full_name,email,role) VALUES ('${PLAIN}','Plain','plain-hide@a.test','admin');
    INSERT INTO app.jobs(id,company_id,slug,category,title,description,city,employment_type,workplace,work_days,weekly_hours,
                         salary_min,salary_max,salary_basis,show_salary,confidential,status,published_at,created_by)
      VALUES ('${JOB}','${A}','hide-a','sales','Cashier','work','Cairo','full_time','onsite','{0,1,2}',40,8000,9000,'net',true,false,
              'published',now(),'${OWNER_A}');
    INSERT INTO app.consent_texts(purpose,version,body_ar,published_at) VALUES ('application_processing','v1','نص', now() - interval '1 day');
    INSERT INTO app.consents(candidate_id,purpose,text_version) VALUES ('${CAND}','application_processing','v1');
    INSERT INTO app.applications(candidate_id,job_id,company_id,method,status,application_source,submitted_at)
      VALUES ('${CAND}','${JOB}','${A}','cv','submitted','direct',now());`);
  tokens.admin = await token({ actor_kind: 'admin', sub: PLAIN });
  tokens.owner = await staffToken(OWNER_A, A);
});

test('a hidden applicant leaves the list, keeps every row, and comes back', async () => {
  assert.equal((await call('POST', `/admin/applicants/${CAND}/listed`, 'owner', { hidden: true })).statusCode, 403);
  for (let i = 0; i < 2; i++)
    assert.equal((await call('POST', `/admin/applicants/${CAND}/listed`, 'admin', { hidden: true })).statusCode, 204);
  assert.ok(!(await ids('/admin/applicants')).includes(CAND));
  assert.ok((await ids('/admin/applicants?hidden=1')).includes(CAND));
  assert.equal(await count(`app.candidates WHERE id = '${CAND}'`), 1);
  assert.equal(await count(`app.applications WHERE candidate_id = '${CAND}'`), 1);
  assert.equal(await count(`app.audit_log WHERE action = 'candidate.hide'`), 1);
  assert.equal((await call('GET', `/admin/jobs/${JOB}/applicants`, 'admin')).json().applicants.length, 1);

  assert.equal((await call('POST', `/admin/applicants/${CAND}/listed`, 'admin', { hidden: false })).statusCode, 204);
  assert.ok((await ids('/admin/applicants')).includes(CAND));
  assert.equal((await call('POST', `/admin/applicants/${UNKNOWN}/listed`, 'admin', { hidden: true })).statusCode, 404);
});

test('a hidden company is marked and its jobs leave the admin list, while the public still sees them', async () => {
  const flag = async () => (await call('GET', '/admin/companies', 'admin')).json().find((c: { id: string }) => c.id === A).hidden;
  assert.equal(await flag(), false);
  assert.equal((await call('POST', `/admin/companies/${A}/listed`, 'admin', { hidden: true })).statusCode, 204);
  assert.equal(await flag(), true);
  assert.ok(!(await ids('/admin/jobs')).includes(JOB));
  const open = await inject(app, { method: 'GET', url: '/v1/public/jobs' });
  assert.ok(open.json().items.some((j: { slug: string }) => j.slug === 'hide-a'));
  assert.equal(await count(`app.companies WHERE id = '${A}'`), 1);

  assert.equal((await call('POST', `/admin/companies/${A}/listed`, 'admin', { hidden: false })).statusCode, 204);
  assert.equal(await flag(), false);
  assert.ok((await ids('/admin/jobs')).includes(JOB));
  assert.equal((await call('POST', `/admin/companies/${UNKNOWN}/listed`, 'admin', { hidden: true })).statusCode, 404);
});

test('nothing in the API deletes a company or an applicant', async () => {
  for (const url of [`/admin/companies/${A}`, `/admin/applicants/${CAND}`])
    assert.ok([403, 404].includes((await call('DELETE', url, 'admin')).statusCode), url); // no such route for anyone
  assert.equal(await count(`pg_proc WHERE proname IN ('admin_delete_company','admin_delete_candidate')`), 0);
});
