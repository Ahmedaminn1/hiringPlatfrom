// The emails about an application a company moved: who gets one, once, and what it says.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { sendStatusEmails, statusEmail } from '../src/jobs/status-emails.js';
import type { Email, Mailer } from '../src/shared/mailer.js';
import type { Db, Tx } from '../src/db/session.js';
import { A, CAND, OWNER_A, makeTestDb } from './helpers.js';

const JOB = 'a2000000-0000-0000-0000-0000000000e1';
const APP = 'a4000000-0000-0000-0000-0000000000e1';
const log = { info() {}, warn() {}, error() {}, debug() {} } as never;
let db: Db;
let raw: Awaited<ReturnType<typeof makeTestDb>>['raw'];

before(async () => {
  const t = await makeTestDb();
  raw = t.raw;
  // The cron connection: the role app_jobs only, as the app_cron login is in a real database.
  db = {
    transaction<T>(fn: (tx: Tx) => Promise<T>): Promise<T> {
      return raw.transaction(async (x) => {
        await x.query('SET LOCAL ROLE app_jobs');
        return fn({ query: (sql, params) => x.query(sql, params as unknown[]) as never });
      });
    },
  };
  await raw.exec(`
    INSERT INTO app.jobs(id,company_id,slug,category,title,description,city,employment_type,workplace,work_days,weekly_hours,salary_min,salary_max,salary_basis,show_salary,confidential,status,published_at,created_by)
    VALUES ('${JOB}','${A}','se-open','sales','Sales rep','Sell','Cairo','full_time','onsite','{0,1,2}',40,8000,9000,'net',true,false,'published',now(),'${OWNER_A}');
    INSERT INTO app.consent_texts(purpose,version,body_ar,published_at) VALUES ('application_processing','v1','نص', now() - interval '1 day');
    INSERT INTO app.consents(candidate_id, purpose, text_version) VALUES ('${CAND}','application_processing','v1');
    INSERT INTO app.applications(id,candidate_id,job_id,company_id,method,status,application_source,submitted_at)
    VALUES ('${APP}','${CAND}','${JOB}','${A}','manual','submitted','search',now());
    UPDATE app.candidates SET email = 'cand@x.test' WHERE id = '${CAND}';
    UPDATE app.status_email_state SET since = now() - interval '1 hour';`);
});

const move = (to: string, by = 'staff') =>
  raw.exec(`INSERT INTO app.application_status_history(application_id,company_id,to_status,changed_by_kind,changed_by,reason_code)
    VALUES ('${APP}','${A}','${to}','${by}',${by === 'system' ? 'NULL' : `'${OWNER_A}'`},${to === 'rejected' ? "'other'" : 'NULL'});`);

function recorder() {
  const sent: Email[] = [];
  const mailer: Mailer = {
    async send(m) {
      sent.push(m);
    },
  };
  return { sent, mailer };
}

test("SE1 a shortlist move is emailed once, in both languages, with a link to the candidate's own applications", async () => {
  await move('shortlisted');
  const { sent, mailer } = recorder();
  assert.deepEqual(await sendStatusEmails(db, mailer, log, { webBaseUrl: 'https://web.test' }), { sent: 1, failed: 0 });
  assert.equal(sent[0]!.to, 'cand@x.test');
  assert.ok(sent[0]!.text.includes('القايمة المختصرة') && sent[0]!.text.includes('shortlist'));
  assert.ok(sent[0]!.text.includes('https://web.test/me/applications'));
  assert.deepEqual(
    await sendStatusEmails(db, recorder().mailer, log, { webBaseUrl: 'https://web.test' }),
    { sent: 0, failed: 0 },
    'not twice',
  );
});

test('SE2 a failed send is tried again, and only the last move of an application is emailed', async () => {
  await move('under_review');
  await move('rejected');
  const failing: Mailer = {
    async send() {
      throw new Error('provider down');
    },
  };
  assert.deepEqual(await sendStatusEmails(db, failing, log, { webBaseUrl: 'https://web.test' }), { sent: 0, failed: 1 });
  const { sent, mailer } = recorder();
  assert.deepEqual(await sendStatusEmails(db, mailer, log, { webBaseUrl: 'https://web.test' }), { sent: 1, failed: 0 });
  assert.ok(sent[0]!.text.includes('مرشحين تانيين'));
});

test('SE3 nothing goes out for a move by the system, a move to review, or an old move before the switch-on', async () => {
  await move('under_review');
  await move('job_closed', 'system');
  assert.deepEqual(await sendStatusEmails(db, recorder().mailer, log, { webBaseUrl: 'https://web.test' }), { sent: 0, failed: 0 });
  await raw.exec(`UPDATE app.status_email_state SET since = now() + interval '1 day'`);
  await move('hired');
  assert.deepEqual(await sendStatusEmails(db, recorder().mailer, log, { webBaseUrl: 'https://web.test' }), { sent: 0, failed: 0 });
});

test('SE4 a confidential company is not named, and job texts are escaped', () => {
  const m = statusEmail({ to_status: 'hired', job_title: '<b>x</b>', company_name: null }, 'https://web.test');
  assert.ok(m.text.includes('الشركة اختارتك'));
  assert.ok(!m.html.includes('<b>x</b>') && m.html.includes('&lt;b&gt;x&lt;/b&gt;'));
});
