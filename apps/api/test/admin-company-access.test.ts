// An admin sees a company's jobs and applicants, and can suspend the company at any time (migration 063).
// The database rules are in supabase/tests/privacy_and_admin_test.sql (R25b-R25d). Every response is also checked against the spec.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import type { PGlite } from '@electric-sql/pglite';
import { checkResponse, loadSpec } from '@hiring/contracts';
import { buildApp } from '../src/app.js';
import { inject, makeTestDb, staffToken, token, testClientIp, JWT_CFG, PEPPER, A, OWNER_A, CAND } from './helpers.js';
import type { Router } from '../src/types.js';

const PLAIN = 'ad000000-0000-0000-0000-0000000000e1';
const SENIOR = 'ad000000-0000-0000-0000-0000000000e2';
const CAND2 = 'c0000000-0000-0000-0000-000000000021';
const JOB = 'a2000000-0000-0000-0000-0000000000e1';

const spec = loadSpec();
let app: Router;
let raw: PGlite;
const tokens: Record<string, string> = {};

async function call(method: string, url: string, who: string | null, payload?: unknown, operationId?: string) {
  const r = await inject(app, { method, url: `/v1${url}`, headers: who ? { authorization: `Bearer ${tokens[who]}` } : {}, payload });
  if (operationId && r.statusCode < 300) {
    const op = spec.operations.find((o) => o.operationId === operationId);
    assert.ok(op, operationId);
    const v = checkResponse(op, r.statusCode, r.headers['content-type'] ?? '', r.body === '' ? undefined : r.json());
    assert.ok(v.ok, `${operationId}: ${v.errors.join('; ')}\n${r.body}`);
  }
  return r;
}

before(async () => {
  const t = await makeTestDb();
  raw = t.raw;
  app = buildApp({
    db: t.db,
    files: {
      async put() {},
      async get() {
        return { bytes: new Uint8Array([137, 80, 78, 71]).buffer, contentType: 'image/png' };
      },
      async delete() {},
    },
    jwt: JWT_CFG,
    clientIp: testClientIp,
    otpPepper: PEPPER,
    webBaseUrl: 'https://jobs.test',
    sms: { async sendOtp() {}, async sendText() {} },
  });
  await raw.exec(`
    INSERT INTO app.admin_users(id, full_name, email, role) VALUES
      ('${PLAIN}', 'Plain', 'plain@ac.test', 'admin'), ('${SENIOR}', 'Senior', 'senior@ac.test', 'senior_admin');
    INSERT INTO app.candidates(id,full_name,phone_e164,phone_verified_at) VALUES ('${CAND2}','Omar','+201100000021',now());
    INSERT INTO app.jobs(id,company_id,slug,category,title,description,city,employment_type,workplace,work_days,weekly_hours,salary_min,salary_max,salary_basis,show_salary,confidential,status,published_at,created_by)
      VALUES ('${JOB}','${A}','ac-open','sales','Sales rep','Sell things','Cairo','full_time','onsite','{0,1,2}',40,8000,9000,'net',true,false,'published',now(),'${OWNER_A}');
    INSERT INTO app.consent_texts(purpose,version,body_ar,published_at) VALUES ('application_processing','v1','نص', now() - interval '1 day');
    INSERT INTO app.consents(candidate_id,purpose,text_version) VALUES ('${CAND}','application_processing','v1'), ('${CAND2}','application_processing','v1');
    INSERT INTO app.applications(id,candidate_id,job_id,company_id,method,status,application_source,submitted_at) VALUES
      ('a4000000-0000-0000-0000-0000000000e1','${CAND}','${JOB}','${A}','cv','shortlisted','direct',now() - interval '2 days'),
      ('a4000000-0000-0000-0000-0000000000e2','${CAND2}','${JOB}','${A}','cv','submitted','direct',now());`);
  tokens.ownerA = await staffToken(OWNER_A, A);
  tokens.plain = await token({ actor_kind: 'admin', sub: PLAIN });
  tokens.senior = await token({ actor_kind: 'admin', sub: SENIOR });
});

test("AC1 an admin lists a company's jobs with applicant counts; a company user cannot", async () => {
  assert.equal((await call('GET', `/admin/companies/${A}/jobs`, 'ownerA')).statusCode, 403);
  const r = await call('GET', `/admin/companies/${A}/jobs`, 'plain', undefined, 'listAdminCompanyJobs');
  assert.equal(r.statusCode, 200, r.body);
  const job = r.json().find((j: { id: string }) => j.id === JOB);
  assert.equal(job.applicants, 2);
  assert.equal(job.shortlisted, 1);
});

test('AC2 an admin sees who applied to a job, by name, with no contact details; an unknown job is 404', async () => {
  assert.equal((await call('GET', `/admin/jobs/${JOB}/applicants`, 'ownerA')).statusCode, 403);
  const r = await call('GET', `/admin/jobs/${JOB}/applicants`, 'plain', undefined, 'listAdminJobApplicants');
  assert.equal(r.statusCode, 200, r.body);
  assert.equal(r.json().job.id, JOB);
  assert.equal(r.json().applicants.length, 2);
  for (const a of r.json().applicants)
    assert.deepEqual(Object.keys(a).sort(), ['candidate_city', 'candidate_id', 'candidate_name', 'id', 'status', 'submitted_at']);
  const first = r.json().applicants[0];
  assert.equal((await call('GET', `/admin/applicants/${first.candidate_id}`, 'plain')).json().candidate.full_name, first.candidate_name);
  assert.equal((await call('GET', '/admin/jobs/a2000000-0000-0000-0000-00000000ffff/applicants', 'plain')).statusCode, 404);
});

test('AC2b an admin lists every job with its company and applicant count, and finds one by either name', async () => {
  assert.equal((await call('GET', '/admin/jobs', 'ownerA')).statusCode, 403);
  const r = await call('GET', '/admin/jobs', 'plain', undefined, 'listAdminJobs');
  assert.equal(r.statusCode, 200, r.body);
  const job = r.json().find((j: { id: string }) => j.id === JOB);
  assert.equal(job.company_id, A);
  assert.equal(job.applicants, 2);
  assert.ok(job.company_name);
  for (const q of [job.title, job.company_name]) {
    const found = await call('GET', `/admin/jobs?q=${encodeURIComponent(q)}`, 'plain');
    assert.ok(
      found.json().some((j: { id: string }) => j.id === JOB),
      q,
    );
  }
  assert.equal((await call('GET', '/admin/jobs?q=zzzz', 'plain')).json().length, 0);
  const own = (await call('GET', `/admin/jobs?company=${A}`, 'plain')).json();
  assert.ok(own.length > 0 && own.every((j: { company_id: string }) => j.company_id === A));
  assert.equal((await call('GET', '/admin/jobs?company=f0000000-0000-0000-0000-00000000ffff', 'plain')).json().length, 0);
});

test('AC3 a plain admin cannot suspend a company alone; a senior admin can, and the company stops taking new activity', async () => {
  const body = { action: 'suspend_company', target_type: 'company', target_id: A, reason_code: 'fraud', note: 'checked by hand' };
  const refused = await call('POST', '/admin/actions', 'plain', body);
  assert.equal(refused.statusCode, 403);
  assert.equal(refused.json().code, 'second_admin_required');
  assert.ok((await call('GET', '/public/jobs', null)).json().items.some((j: { slug: string }) => j.slug === 'ac-open'));

  assert.equal((await call('POST', '/admin/actions', 'senior', body)).statusCode, 201);
  const company = (await call('GET', '/admin/companies', 'senior')).json().find((c: { id: string }) => c.id === A);
  assert.equal(company.status, 'suspended');
  assert.equal(
    (await call('GET', '/public/jobs', null)).json().items.some((j: { slug: string }) => j.slug === 'ac-open'),
    false,
  );
  // what the company already has stays readable
  assert.equal((await call('GET', `/admin/jobs/${JOB}/applicants`, 'senior')).json().applicants.length, 2);
});

test('AC4 unsuspending brings the company and its jobs back', async () => {
  const r = await call('POST', '/admin/actions', 'senior', {
    action: 'unsuspend_company',
    target_type: 'company',
    target_id: A,
    reason_code: 'checked_ok',
  });
  assert.equal(r.statusCode, 201, r.body);
  assert.ok((await call('GET', '/public/jobs', null)).json().items.some((j: { slug: string }) => j.slug === 'ac-open'));
});

test('AC5 the company list carries job and applicant counts', async () => {
  const c = (await call('GET', '/admin/companies', 'plain')).json().find((x: { id: string }) => x.id === A);
  assert.equal(c.jobs_count, 1);
  assert.equal(c.applicants_count, 2);
});

test('AC6 an admin lists applicants with how many jobs each applied to, and opens a profile with the phone and email', async () => {
  assert.equal((await call('GET', '/admin/applicants', 'ownerA')).statusCode, 403);
  const list = await call('GET', '/admin/applicants', 'plain', undefined, 'listAdminApplicants');
  assert.equal(list.statusCode, 200, list.body);
  const omar = list.json().find((p: { id: string }) => p.id === CAND2);
  assert.equal(omar.applications_count, 1);
  assert.deepEqual(Object.keys(omar).sort(), ['applications_count', 'city', 'full_name', 'id', 'last_applied_at']);
  assert.equal((await call('GET', '/admin/applicants?q=zzzz', 'plain')).json().length, 0);

  const r = await call('GET', `/admin/applicants/${CAND2}`, 'plain', undefined, 'getAdminApplicant');
  assert.equal(r.statusCode, 200, r.body);
  assert.equal(r.json().candidate.full_name, 'Omar');
  assert.equal(r.json().applications[0].job_title, 'Sales rep');
  assert.equal('phone_e164' in r.json().candidate, false);
  assert.match(r.json().contact.phone_e164, /^\+/);
  assert.ok('email' in r.json().contact);
  assert.equal((await call('GET', '/admin/applicants/c0000000-0000-0000-0000-00000000ffff', 'plain')).statusCode, 404);
});

test("AC9 an admin sees a company's logo even before it is verified; a company with none is 404", async () => {
  const listed = async () => (await call('GET', `/admin/jobs?company=${A}`, 'plain', undefined, 'listAdminJobs')).json()[0].has_logo;
  assert.equal(await listed(), false);
  assert.equal((await call('GET', `/admin/companies/${A}/logo`, 'plain')).statusCode, 404);
  await raw.exec(`INSERT INTO app.company_logos(company_id, storage_key, content_type) VALUES ('${A}','logo/a.png','image/png');
    UPDATE app.companies SET verification = 'pending' WHERE id = '${A}';`);
  assert.equal(await listed(), true);
  assert.equal((await call('GET', `/admin/companies/${A}/logo`, 'ownerA')).statusCode, 403);
  const r = await call('GET', `/admin/companies/${A}/logo`, 'plain');
  assert.equal(r.statusCode, 200, r.body);
  assert.equal(r.headers['content-type'], 'image/png');
});
