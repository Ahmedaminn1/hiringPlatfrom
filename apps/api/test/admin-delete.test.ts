// A senior admin deletes an applicant or a company for good (migration 081): the rows go, everyone else is left alone.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import type { PGlite } from '@electric-sql/pglite';
import { buildApp } from '../src/app.js';
import { inject, makeTestDb, staffToken, token, testClientIp, JWT_CFG, PEPPER, A, B, OWNER_A, OWNER_B, CAND } from './helpers.js';
import type { Router } from '../src/types.js';

const PLAIN = 'ad000000-0000-0000-0000-0000000000d1';
const SENIOR = 'ad000000-0000-0000-0000-0000000000d2';
const HIRED = 'c0000000-0000-0000-0000-0000000000d1';
const JOB_A = 'a2000000-0000-0000-0000-0000000000d1';
const JOB_B = 'b2000000-0000-0000-0000-0000000000d1';
const APP_A = 'a3000000-0000-0000-0000-0000000000d1';
const APP_B = 'b3000000-0000-0000-0000-0000000000d1';
const UNKNOWN = 'f0000000-0000-0000-0000-00000000ffff';

let app: Router;
let raw: PGlite;
const tokens: Record<string, string> = {};

const call = (method: string, url: string, who: string, payload?: unknown) =>
  inject(app, { method, url: `/v1${url}`, headers: { authorization: `Bearer ${tokens[who]}` }, payload });
const count = async (sql: string) => Number((await raw.query<{ n: number }>(`SELECT count(*)::int AS n FROM ${sql}`)).rows[0]?.n);

before(async () => {
  const t = await makeTestDb();
  raw = t.raw;
  app = buildApp({ db: t.db, jwt: JWT_CFG, clientIp: testClientIp, otpPepper: PEPPER, webBaseUrl: 'https://jobs.test', sms: { async sendOtp() {}, async sendText() {} } });
  await raw.exec(`
    INSERT INTO app.admin_users(id,full_name,email,role) VALUES
      ('${PLAIN}','Plain','plain-del@a.test','admin'), ('${SENIOR}','Senior','senior-del@a.test','senior_admin');
    INSERT INTO app.candidates(id,full_name,phone_e164,phone_verified_at) VALUES ('${HIRED}','Hired One','+201100000041',now());
    INSERT INTO app.jobs(id,company_id,slug,category,title,description,city,employment_type,workplace,work_days,weekly_hours,
                         salary_min,salary_max,salary_basis,show_salary,confidential,status,published_at,created_by) VALUES
      ('${JOB_A}','${A}','del-a','sales','Cashier','work','Cairo','full_time','onsite','{0,1,2}',40,8000,9000,'net',true,false,'published',now(),'${OWNER_A}'),
      ('${JOB_B}','${B}','del-b','sales','Driver','work','Giza','full_time','onsite','{0,1,2}',40,8000,9000,'net',true,false,'published',now(),'${OWNER_B}');
    INSERT INTO app.consent_texts(purpose,version,body_ar,published_at) VALUES ('application_processing','v1','نص', now() - interval '1 day');
    INSERT INTO app.consents(candidate_id,purpose,text_version) VALUES ('${CAND}','application_processing','v1'), ('${HIRED}','application_processing','v1');
    INSERT INTO app.applications(id,candidate_id,job_id,company_id,method,status,application_source,submitted_at) VALUES
      ('${APP_A}','${HIRED}','${JOB_A}','${A}','cv','hired','direct',now()),
      ('${APP_B}','${CAND}','${JOB_B}','${B}','cv','submitted','direct',now());
    INSERT INTO app.employees(company_id,source,application_id,candidate_id,full_name,job_title,manager_staff_id,start_date,probation_months)
      VALUES ('${A}','platform','${APP_A}','${HIRED}','Hired One','Cashier','${OWNER_A}','2026-01-01',3);
    INSERT INTO app.candidate_files(candidate_id,storage_key,kind,mime_type,size_bytes)
      VALUES ('${HIRED}','cv/hired.pdf','cv','application/pdf',10);
    INSERT INTO app.deletion_requests(candidate_id,due_at) VALUES ('${HIRED}', now() + interval '30 days');
    INSERT INTO app.complaints(from_kind,from_id,company_id,job_id,body) VALUES
      ('candidate','${HIRED}','${B}','${JOB_B}','about B'), ('staff','${OWNER_B}','${B}',NULL,'by B');
    INSERT INTO app.company_documents(company_id,doc_type,storage_key) VALUES ('${B}','tax_card','docs/b-tax.pdf');`);
  // What sits deeper than one step below a person or a company, where a delete is most easily refused.
  await raw.exec(`
    INSERT INTO app.consent_texts(purpose,version,body_ar,published_at) VALUES ('voice_recording','v1','نص', now() - interval '1 day');
    INSERT INTO app.consents(id,candidate_id,purpose,text_version,job_id,company_id) VALUES
      ('c5000000-0000-0000-0000-0000000000d1','${HIRED}','voice_recording','v1','${JOB_A}','${A}');
    INSERT INTO app.voice_interviews(id,application_id,company_id,status,recording_consent_id,expires_at) VALUES
      ('c6000000-0000-0000-0000-0000000000d1','${APP_A}','${A}','invited','c5000000-0000-0000-0000-0000000000d1', now() + interval '1 day');
    INSERT INTO app.screening_questions(id,job_id,company_id,stage,qtype,prompt) VALUES
      ('c7000000-0000-0000-0000-0000000000d1','${JOB_A}','${A}','voice_interview','voice','why');
    INSERT INTO app.voice_answers(voice_interview_id,company_id,question_id,audio_storage_key) VALUES
      ('c6000000-0000-0000-0000-0000000000d1','${A}','c7000000-0000-0000-0000-0000000000d1','voice/hired.ogg');
    INSERT INTO app.consents(id,candidate_id,purpose,text_version,job_id,company_id) VALUES
      ('c5000000-0000-0000-0000-0000000000d2','${CAND}','voice_recording','v1','${JOB_B}','${B}');
    INSERT INTO app.voice_interviews(application_id,company_id,status,recording_consent_id,expires_at) VALUES
      ('${APP_B}','${B}','invited','c5000000-0000-0000-0000-0000000000d2', now() + interval '1 day');
    INSERT INTO app.referral_codes(code,owner_label,company_id) VALUES ('BCODE1','b','${B}');
    INSERT INTO app.campaigns(id,company_id,name,channel) VALUES ('c8000000-0000-0000-0000-0000000000d1','${B}','x','facebook');
    UPDATE app.applications SET referral_code = 'BCODE1', campaign_id = 'c8000000-0000-0000-0000-0000000000d1' WHERE id = '${APP_B}';
    INSERT INTO app.offer_letters(company_id,application_id,title,start_date,salary_amount,salary_basis,schedule_text,manager_staff_id,created_by)
      VALUES ('${B}','${APP_B}','Driver','2026-02-01',8000,'net','9-5','${OWNER_B}','${OWNER_B}');
    INSERT INTO app.subscription_payments(company_id,subscription_id,plan_code,amount_egp,method,provider,provider_ref,status)
      SELECT company_id, id, plan_code, 100, (enum_range(NULL::app.payment_method_kind))[1], 'manual', 'ref-b', 'paid'
        FROM app.company_subscriptions WHERE company_id = '${B}';
    INSERT INTO app.company_logos(company_id,storage_key,content_type) VALUES ('${B}','logos/b.png','image/png');`);
  for (const [company, owner, person, n] of [
    [A, OWNER_A, HIRED, 'a'],
    [B, OWNER_B, CAND, 'b'],
  ])
    await raw.exec(`
      INSERT INTO app.internships(id,company_id,category,title,description,workplace,hours_per_week,starts_on,weeks,stipend_monthly,
                                  stipend_method,mentor_staff_id,mentor_hours_per_week,mentor_background,entry_task,entry_task_minutes,created_by)
        VALUES ('9100000${n}-0000-0000-0000-000000000001','${company}','content','Intern','...','hybrid',25,current_date+30,8,4500,
                'instapay','${owner}',3,'5 years running content for brands','t',30,'${owner}');
      INSERT INTO app.internship_outcomes(id,internship_id,company_id,week_from,week_to,title,deliverable)
        SELECT ('9200000${n}-0000-0000-0000-00000000000' || g)::uuid, '9100000${n}-0000-0000-0000-000000000001','${company}', g, g,
               'o' || g, 'a deliverable number ' || g FROM generate_series(1,3) g;
      UPDATE app.internships SET company_commitment_at = now() WHERE id = '9100000${n}-0000-0000-0000-000000000001';
      UPDATE app.internships SET status = 'published' WHERE id = '9100000${n}-0000-0000-0000-000000000001';
      INSERT INTO app.internship_applications(id,internship_id,company_id,candidate_id)
        VALUES ('9300000${n}-0000-0000-0000-000000000001','9100000${n}-0000-0000-0000-000000000001','${company}','${person}');
      INSERT INTO app.internship_placements(id,application_id,internship_id,company_id,candidate_id,category,mentor_staff_id,starts_on,ends_on,stipend_monthly)
        VALUES ('9400000${n}-0000-0000-0000-000000000001','9300000${n}-0000-0000-0000-000000000001','9100000${n}-0000-0000-0000-000000000001',
                '${company}','${person}','content','${owner}',current_date+30,current_date+86,4500);
      INSERT INTO app.internship_deliverables(placement_id,company_id,candidate_id,outcome_id,title,link_or_key)
        VALUES ('9400000${n}-0000-0000-0000-000000000001','${company}','${person}','9200000${n}-0000-0000-0000-000000000001','work','https://x.test');`);
  tokens.plain = await token({ actor_kind: 'admin', sub: PLAIN });
  tokens.senior = await token({ actor_kind: 'admin', sub: SENIOR });
  tokens.owner = await staffToken(OWNER_A, A);
});

test('only a senior admin deletes; a plain admin and a company owner are refused and nothing goes', async () => {
  for (const who of ['plain', 'owner']) {
    assert.equal((await call('DELETE', `/admin/applicants/${HIRED}`, who)).statusCode, 403, who);
    assert.equal((await call('DELETE', `/admin/companies/${B}`, who, { name: 'B' })).statusCode, 403, who);
  }
  assert.equal(await count(`app.candidates WHERE id = '${HIRED}'`), 1);
  assert.equal(await count(`app.companies WHERE id = '${B}'`), 1);
});

test('a hired applicant with a file, a complaint and an open request is deleted; their files are queued', async () => {
  const r = await call('DELETE', `/admin/applicants/${HIRED}`, 'senior');
  assert.equal(r.statusCode, 204, r.body);
  for (const sql of [
    `app.candidates WHERE id = '${HIRED}'`,
    `app.applications WHERE id = '${APP_A}'`,
    `app.employees WHERE full_name = 'Hired One'`,
    `app.complaints WHERE from_id = '${HIRED}'`,
    `app.deletion_requests WHERE candidate_id = '${HIRED}'`,
  ])
    assert.equal(await count(sql), 0, sql);
  for (const key of ['cv/hired.pdf', 'voice/hired.ogg'])
    assert.equal(await count(`app.storage_deletions WHERE storage_key = '${key}'`), 1, key);
  assert.equal(await count(`app.audit_log WHERE action = 'candidate.delete' AND entity_id = '${HIRED}'`), 1);
  assert.equal(await count(`app.companies WHERE id = '${A}'`), 1);
  assert.equal((await call('DELETE', `/admin/applicants/${UNKNOWN}`, 'senior')).statusCode, 404);
});

test('a company goes only with its own name typed; its jobs, staff and applications go, the applicant stays', async () => {
  const wrong = await call('DELETE', `/admin/companies/${B}`, 'senior', { name: 'A' });
  assert.equal(wrong.statusCode, 422, wrong.body);
  assert.equal(wrong.json().code, 'company_name_mismatch');
  assert.equal(await count(`app.companies WHERE id = '${B}'`), 1);

  const r = await call('DELETE', `/admin/companies/${B}`, 'senior', { name: ' B ' });
  assert.equal(r.statusCode, 204, r.body);
  for (const sql of [
    `app.companies WHERE id = '${B}'`,
    `app.jobs WHERE company_id = '${B}'`,
    `app.staff_users WHERE company_id = '${B}'`,
    `app.applications WHERE id = '${APP_B}'`,
    `app.company_subscriptions WHERE company_id = '${B}'`,
    `app.complaints WHERE body IN ('about B','by B')`,
  ])
    assert.equal(await count(sql), 0, sql);
  for (const key of ['docs/b-tax.pdf', 'logos/b.png'])
    assert.equal(await count(`app.storage_deletions WHERE storage_key = '${key}'`), 1, key);
  assert.equal(await count(`app.subscription_payments WHERE company_id = '${B}'`), 0);
  assert.equal(await count(`app.candidates WHERE id = '${CAND}'`), 1);
  assert.equal(await count(`app.companies WHERE id = '${A}'`), 1);
  assert.equal(await count(`app.audit_log WHERE action = 'company.delete' AND entity_id = '${B}'`), 1);
  assert.equal((await call('DELETE', `/admin/companies/${UNKNOWN}`, 'senior', { name: 'x' })).statusCode, 404);
});
