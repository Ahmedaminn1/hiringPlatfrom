// Plans the admin makes (migration 072): the CV limit, the job post limit, and contact details that stay hidden.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import type { PGlite } from '@electric-sql/pglite';
import { buildApp } from '../src/app.js';
import {
  candidateToken,
  inject,
  makeTestDb,
  staffToken,
  token,
  testClientIp,
  JWT_CFG,
  PEPPER,
  A,
  B,
  OWNER_A,
  RECRUITER_A,
  OWNER_B,
} from './helpers.js';
import type { Router } from '../src/types.js';

const ADMIN = 'ad000000-0000-0000-0000-000000000001';
const MANAGER_A = 'a1000000-0000-0000-0000-000000000003';
const CAND2 = 'c0000000-0000-0000-0000-000000000020';
const JOB = 'a2000000-0000-0000-0000-000000000001';
const JOB2 = 'a2000000-0000-0000-0000-000000000002'; // assigned to the department manager, no applicants
const Q = 'a3000000-0000-0000-0000-000000000001';
const R = 'a5000000-0000-0000-0000-000000000001';

let app: Router;
let raw: PGlite;
const tokens: Record<string, string> = {};
const apps = { cand: '', cand2: '' };

const call = (method: string, url: string, who: string | null, payload?: unknown) =>
  inject(app, { method, url: `/v1${url}`, headers: who ? { authorization: `Bearer ${tokens[who]}` } : {}, payload });

before(async () => {
  const t = await makeTestDb();
  raw = t.raw;
  app = buildApp({ db: t.db, jwt: JWT_CFG, clientIp: testClientIp, otpPepper: PEPPER, sms: { async sendOtp() {}, async sendText() {} } });
  await raw.exec(`
    INSERT INTO app.staff_users(id,company_id,full_name,email,role) VALUES ('${MANAGER_A}','${A}','Manager A','ma@a.test','dept_manager');
    INSERT INTO app.candidates(id,full_name,phone_e164,phone_verified_at) VALUES ('${CAND2}','Omar Said','+201100000020',now());
    INSERT INTO app.candidate_files(candidate_id,kind,storage_key,mime_type,size_bytes) SELECT id,'cv','cv/'||id||'.pdf','application/pdf',10 FROM app.candidates;
    UPDATE app.candidates SET full_name = coalesce(nullif(full_name,''),'Test Candidate'), city = coalesce(nullif(city,''),'Cairo');
    INSERT INTO app.profile_facts(candidate_id,fact_type,value,source,status) SELECT id,'skill','{"name":"sales"}'::jsonb,'manual','candidate_confirmed' FROM app.candidates;
    UPDATE app.candidates SET full_name = 'Mona Ali Hassan' WHERE id = 'c0000000-0000-0000-0000-000000000010';
    INSERT INTO app.jobs(id,company_id,slug,category,title,description,city,employment_type,workplace,work_days,weekly_hours,salary_min,salary_max,salary_basis,status,published_at,created_by) VALUES
      ('${JOB}','${A}','ca-1','sales','A1','...','Cairo','full_time','onsite','{0,1,2}',40,8000,9000,'net','published',now(),'${OWNER_A}'),
      ('${JOB2}','${A}','ca-2','sales','A2','...','Cairo','full_time','onsite','{0,1,2}',40,8000,9000,'net','published',now(),'${OWNER_A}');
    INSERT INTO app.staff_job_access(staff_id,job_id,company_id) VALUES ('${MANAGER_A}','${JOB2}','${A}');
    INSERT INTO app.screening_questions(id,job_id,company_id,stage,qtype,prompt,required,position) VALUES ('${Q}','${JOB}','${A}','application','yes_no','Start now?',true,0);
    INSERT INTO app.job_requirements(id,job_id,company_id,kind,text,is_uncertain,position) VALUES
      ('${R}','${JOB}','${A}','must','Driving licence',true,0),
      ('a5000000-0000-0000-0000-000000000002','${JOB}','${A}','nice','English',false,1);
    INSERT INTO app.consent_texts(purpose,version,body_ar,published_at) VALUES ('application_processing','v1','نص', now() - interval '1 day');
    INSERT INTO app.privacy_policy_versions(version,published_at) VALUES ('p1', now() - interval '1 day');`);
  tokens.cand = await candidateToken();
  tokens.cand2 = await token({ actor_kind: 'candidate', sub: CAND2, candidate_id: CAND2 });
  tokens.ownerA = await staffToken(OWNER_A, A);
  tokens.recruiterA = await staffToken(RECRUITER_A, A);
  tokens.managerA = await staffToken(MANAGER_A, A);
  tokens.ownerB = await staffToken(OWNER_B, B);
  tokens.admin = await token({ actor_kind: 'admin', sub: ADMIN });
  await raw.exec(
    `INSERT INTO app.admin_users(id,full_name,email,role) VALUES ('${ADMIN}','Admin','admin@w.test','admin') ON CONFLICT DO NOTHING`,
  );
  for (const [who, key, yes] of [
    ['cand', 'ca-key-0001', true],
    ['cand2', 'ca-key-0002', false],
  ] as const) {
    await call('POST', '/me/consents', who, { purpose: 'application_processing', text_version: 'v1' });
    const r = await call('POST', '/me/applications', who, {
      job_id: JOB,
      idempotency_key: key,
      consent: { text_version: 'v1', policy_version: 'p1' },
      answers: [{ question_id: Q, answer: yes }],
      requirement_answers: [{ requirement_id: R, answer: yes }],
    });
    assert.equal(r.statusCode, 201, r.body);
    apps[who] = r.json().id;
  }
});

let plan = '';
const limits = { name: 'Standard', price_egp: 900, duration_days: 30, job_posts_limit: 3, cv_limit: 1 };

test('PK1 only an admin makes plans and puts them on a company', async () => {
  for (const who of ['ownerA', 'cand']) assert.equal((await call('POST', '/admin/plans', who, limits)).statusCode, 403, who);
  const made = await call('POST', '/admin/plans', 'admin', limits);
  assert.equal(made.statusCode, 201, made.body);
  plan = made.json().code;
  assert.equal((await call('POST', '/admin/plans', 'admin', limits)).json().code, 'plan_name_taken');
  assert.equal((await call('PUT', `/admin/companies/${A}/plan`, 'ownerA', { plan })).statusCode, 403);
  const set = await call('PUT', `/admin/companies/${A}/plan`, 'admin', { plan });
  assert.equal(set.statusCode, 200, set.body);
  const usage = (await call('GET', `/admin/companies/${A}/plan`, 'admin')).json();
  assert.equal(usage.cv_limit, 1);
  assert.equal(usage.cvs_used, 0);
  assert.equal(usage.job_posts_used, 0, 'a new period counts from now');
  const listed = (await call('GET', '/admin/plans', 'admin')).json();
  assert.equal(listed.find((p: { code: string }) => p.code === plan).companies, 1);
});

test('PK2 the CV limit: the first applicant opens and stays open, the next one is locked', async () => {
  const before = (await call('GET', `/company/jobs/${JOB}/applications`, 'ownerA')).json().items;
  assert.ok(
    before.every((i: { card: { skills: string[] } }) => i.card.skills.length === 0),
    'nothing of a CV in the list before it is opened',
  );
  const first = (await call('GET', `/company/applications/${apps.cand}`, 'ownerA')).json();
  assert.equal(first.cv_locked, false);
  assert.ok(first.facts.length > 0);
  const second = (await call('GET', `/company/applications/${apps.cand2}`, 'ownerA')).json();
  assert.equal(second.cv_locked, true);
  assert.deepEqual([second.facts, second.answers, second.checks], [[], [], []]);
  // Nor the contact: neither on the page nor in the list, until the CV is opened.
  assert.equal(second.contact, null);
  assert.ok(first.contact.phone_e164);
  const listed = (await call('GET', `/company/jobs/${JOB}/applications`, 'ownerA')).json().items;
  const contactOf = (id: string) => listed.find((x: { application_id: string }) => x.application_id === id).contact;
  assert.equal(contactOf(apps.cand2), null);
  assert.ok(contactOf(apps.cand).phone_e164);
  assert.equal((await call('GET', `/company/applications/${apps.cand}`, 'ownerA')).json().cv_locked, false);
  const mine = (await call('GET', '/employer/subscription', 'ownerA')).json();
  assert.deepEqual(mine.usage, { job_posts: 0, cvs: 1 });
  assert.equal((await call('GET', `/company/applications/${apps.cand2}`, 'ownerB')).statusCode, 404);
});

test('PK3 a phone or email typed inside the profile is covered', async () => {
  await raw.exec(`INSERT INTO app.profile_facts(candidate_id,fact_type,value,source,status)
    VALUES ('c0000000-0000-0000-0000-000000000010','experience',
            '{"title":"Sales 2019-2022","company":"call 010 1234 5678 or mona@mail.test or ٠١٠١٢٣٤٥٦٧٨"}','manual','candidate_confirmed')`);
  const body = (await call('GET', `/company/applications/${apps.cand}`, 'ownerA')).body;
  for (const hidden of ['1234 5678', 'mona@mail.test', '٠١٠١٢٣٤٥٦٧٨']) assert.ok(!body.includes(hidden), hidden);
  assert.ok(body.includes('Sales 2019-2022'));
});

test('PK4 the job post limit counts what was published in the period', async () => {
  const publish = (n: number) =>
    raw.exec(`BEGIN;
      SELECT set_config('app.actor_kind','staff',true), set_config('app.user_id','${OWNER_A}',true), set_config('app.company_id','${A}',true);
      INSERT INTO app.jobs(company_id,slug,category,title,description,city,employment_type,workplace,work_days,weekly_hours,salary_min,salary_max,salary_basis,status,published_at,created_by)
      VALUES ('${A}','pk-${n}','sales','P','...','Cairo','full_time','onsite','{0}',40,8000,9000,'net','published',now(),'${OWNER_A}');
      COMMIT;`);
  await raw.exec(`UPDATE app.companies SET status = 'active' WHERE id = '${A}'`);
  for (const n of [3, 4, 5]) await publish(n);
  await assert.rejects(publish(6), /plan_job_posts_limit/);
  await raw.exec('ROLLBACK');
});
