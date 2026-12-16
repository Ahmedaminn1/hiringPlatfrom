// Phase 3, batch 4: interviews. Criteria I1-I16 in docs/phase-3/BATCH-4-INTERVIEWS.md. No message is sent: the candidate answers from their profile.
// Database rules (slots, one open interview, link actions, apology cutoff, attendance, isolation) are in
// supabase/tests/interview_links_test.sql; this file checks the API around them: roles, the SMS after commit, the links, the contract.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import type { PGlite } from '@electric-sql/pglite';
import { checkResponse, loadSpec } from '@hiring/contracts';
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
  CAND,
} from './helpers.js';
import type { Router } from '../src/types.js';

const MANAGER_A = 'a1000000-0000-0000-0000-000000000003';
const JOB = 'a2000000-0000-0000-0000-000000000001';
const APP1 = 'a4000000-0000-0000-0000-000000000001'; // shortlisted
const APP2 = 'a4000000-0000-0000-0000-000000000002'; // submitted
const CAND2 = 'c0000000-0000-0000-0000-000000000020';
const BASE = 'https://jobs.example.test';

let app: Router;
let raw: PGlite;
const tokens: Record<string, string> = {};
const outbox: { phone: string; body: string }[] = [];
let quotaBefore = -1;
const spec = loadSpec();

const call = (method: string, url: string, who: string | null, payload?: unknown) =>
  inject(app, { method, url: `/v1${url}`, headers: who ? { authorization: `Bearer ${tokens[who]}` } : {}, payload });
const conforms = (operationId: string, r: { statusCode: number; headers: Record<string, string>; json(): unknown }) => {
  const o = spec.operations.find((x) => x.operationId === operationId);
  assert.ok(o, operationId);
  const v = checkResponse(o, r.statusCode, r.headers['content-type'] ?? '', r.json());
  assert.ok(v.ok, `${operationId} ${r.statusCode}: ${v.errors.join('; ')}`);
};
const hoursFromNow = (h: number) => new Date(Date.now() + h * 3_600_000).toISOString();
const slot = (h: number) => ({ start: hoursFromNow(h), end: hoursFromNow(h + 1) });
const myInterviews = async () => (await call('GET', '/me/interviews', 'cand')).json() as { id: string; status: string }[];

before(async () => {
  const t = await makeTestDb();
  raw = t.raw;
  app = buildApp({
    db: t.db,
    jwt: JWT_CFG,
    clientIp: testClientIp,
    otpPepper: PEPPER,
    webBaseUrl: BASE,
    sms: {
      async sendOtp() {},
      async sendText(phone, body) {
        outbox.push({ phone, body });
      },
    },
  });
  await raw.exec(`
    INSERT INTO app.staff_users(id,company_id,full_name,email,role) VALUES ('${MANAGER_A}','${A}','Manager A','ma@a.test','dept_manager');
    INSERT INTO app.candidates(id,full_name,phone_e164,phone_verified_at) VALUES ('${CAND2}','Omar Said','+201100000020',now());
    UPDATE app.candidates SET full_name = 'Mona Ali Hassan' WHERE id = '${CAND}';
    INSERT INTO app.jobs(id,company_id,slug,category,title,description,city,employment_type,workplace,work_days,weekly_hours,salary_min,salary_max,salary_basis,status,published_at,created_by) VALUES
      ('${JOB}','${A}','iv-1','sales','Sales rep','...','Cairo','full_time','onsite','{0,1,2}',40,8000,9000,'net','published',now(),'${OWNER_A}');
    INSERT INTO app.consent_texts(purpose,version,body_ar,published_at) VALUES ('application_processing','v1','نص', now() - interval '1 day');
    INSERT INTO app.consents(candidate_id,purpose,text_version) VALUES ('${CAND}','application_processing','v1'), ('${CAND2}','application_processing','v1');
    INSERT INTO app.applications(id,candidate_id,job_id,company_id,method,status,application_source,submitted_at) VALUES
      ('${APP1}','${CAND}','${JOB}','${A}','cv','shortlisted','direct',now()),
      ('${APP2}','${CAND2}','${JOB}','${A}','cv','submitted','direct',now());`);
  tokens.cand = await candidateToken();
  tokens.cand2 = await token({ actor_kind: 'candidate', sub: CAND2, candidate_id: CAND2 });
  tokens.ownerA = await staffToken(OWNER_A, A);
  tokens.recruiterA = await staffToken(RECRUITER_A, A);
  tokens.managerA = await staffToken(MANAGER_A, A);
  tokens.ownerB = await staffToken(OWNER_B, B);
  tokens.admin = await token({ actor_kind: 'admin', sub: 'ad000000-0000-0000-0000-000000000001' });
  quotaBefore = (await call('GET', '/me/application-quota', 'cand')).json().used;
});

const propose = (who: string, id = APP1, body: unknown = { slots: [slot(48), slot(72)], location: 'Office, 3rd floor' }) =>
  call('POST', `/company/applications/${id}/interviews`, who, body);

test('I1 only the company owner or a recruiter proposes; a manager reads; candidates, admins and other companies cannot', async () => {
  for (const who of ['cand', 'admin']) assert.equal((await propose(who)).statusCode, 403, who);
  assert.equal((await propose('managerA')).statusCode, 403);
  assert.equal((await propose('ownerB')).statusCode, 404);
  assert.equal((await call('GET', `/company/applications/${APP1}/interviews`, 'ownerB')).statusCode, 404);
  assert.equal((await propose('ownerA', APP2)).json().code, 'interview_needs_shortlist');
  assert.equal(outbox.length, 0);
});

test('I2 slots are checked: future, end after start, at most 6, a place is required', async () => {
  const bad = [
    { slots: [{ start: hoursFromNow(5), end: hoursFromNow(4) }], location: 'x' },
    { slots: [], location: 'x' },
    { slots: Array.from({ length: 7 }, (_, i) => slot(24 + i * 2)), location: 'x' },
    { slots: [slot(48)], location: '' },
    { slots: [{ start: hoursFromNow(30), end: hoursFromNow(56) }], location: 'x' }, // over 24 hours
    { slots: [slot(48)], location: 'x', phone: '+20' },
  ];
  for (const b of bad) assert.equal((await propose('ownerA', APP1, b)).statusCode, 400, JSON.stringify(b));
  const past = await propose('ownerA', APP1, { slots: [slot(-3)], location: 'x' });
  assert.equal(past.statusCode, 400);
  assert.equal(past.json().code, 'invalid_slots');
});

test('I3 a proposal saves the interview and sends nothing: no SMS, no WhatsApp', async () => {
  const r = await propose('recruiterA', APP1, {
    slots: [slot(48), { start: hoursFromNow(72), end: hoursFromNow(79) }],
    location: 'Office, 3rd floor',
  }); // a 7-hour slot: the company chooses its own times
  assert.equal(r.statusCode, 201, r.body);
  conforms('proposeInterview', r);
  assert.equal(r.json().sms, 'in_app');
  assert.equal(outbox.length, 0);
  assert.doesNotMatch(r.body, /[A-Za-z0-9_-]{43}/, 'no link token in the answer');
  const row = (await raw.query<{ n: number }>(`SELECT count(*)::int AS n FROM app.interviews WHERE link_token_hash IS NOT NULL`)).rows[0]!;
  assert.equal(row.n, 1);
});

test('I4 one open interview per application', async () => {
  const r = await propose('ownerA');
  assert.equal(r.statusCode, 409);
  assert.equal(r.json().code, 'interview_already_active');
});

test('I5 the candidate sees the interview in their profile, with the job, company, place and slots and no personal data; nobody else does', async () => {
  assert.equal((await call('GET', '/me/interviews', 'ownerA')).statusCode, 403, "a company cannot read a candidate's interviews");
  assert.deepEqual((await call('GET', '/me/interviews', 'cand2')).json(), []);
  const r = await call('GET', '/me/interviews', 'cand');
  assert.equal(r.statusCode, 200, r.body);
  conforms('listMyInterviews', r);
  const [v] = r.json();
  assert.equal(r.json().length, 1);
  assert.equal(v.job_title, 'Sales rep');
  assert.equal(v.status, 'proposed');
  assert.equal(v.open, true);
  assert.equal(v.slots.length, 2);
  assert.doesNotMatch(r.body, /Mona|\+20|c0000000|a4000000/);
});

test('I6 a wrong, unknown or malformed link token is the same 410', async () => {
  for (const t of ['short', 'x'.repeat(43), 'y'.repeat(42) + '!']) {
    for (const [m, u, p] of [
      ['GET', `/links/interviews/${t}`],
      ['POST', `/links/interviews/${t}/actions`, { action: 'confirm' }],
      ['GET', `/links/absences/${t}`],
      ['POST', `/links/absences/${t}/response`, { response: 'other' }],
    ] as const) {
      const r = await call(m, u, null, p);
      assert.equal(r.statusCode, 410, `${m} ${u}`);
      assert.equal(r.json().code, 'link_invalid');
    }
  }
});

test('I7 with two slots the candidate must pick one; asking for another time is recorded; then picking confirms; only the owner can act', async () => {
  const id = (await myInterviews())[0]!.id;
  const act = (body: unknown, who = 'cand') => call('POST', `/me/interviews/${id}/actions`, who, body);
  assert.equal((await act({ action: 'confirm' }, 'cand2')).statusCode, 404, 'another candidate cannot act on it');
  assert.equal((await act({ action: 'confirm' }, 'ownerA')).statusCode, 403);
  assert.equal((await act({ action: 'confirm' })).json().code, 'invalid_slot');
  assert.equal((await act({ action: 'choose_slot', slot_index: 1, phone: 'x' })).statusCode, 400);
  const re = await act({ action: 'request_reschedule', suggested_time: 'Sunday morning' });
  assert.equal(re.statusCode, 200, re.body);
  conforms('actOnMyInterview', re);
  assert.equal(re.json().status, 'reschedule_requested');
  const ok = await act({ action: 'choose_slot', slot_index: 1 });
  assert.equal(ok.statusCode, 200, ok.body);
  assert.equal(ok.json().status, 'confirmed');
  assert.equal(ok.json().can_apologize, true);
  assert.equal((await act({ action: 'choose_slot', slot_index: 0 })).json().code, 'interview_not_open');
  const st = await raw.query<{ status: string }>(`SELECT status::text FROM app.applications WHERE id = '${APP1}'`);
  assert.equal(st.rows[0]!.status, 'interview_scheduled');
});

test('I8 the company lists the interviews of an application, without any link token', async () => {
  const r = await call('GET', `/company/applications/${APP1}/interviews`, 'ownerA');
  assert.equal(r.statusCode, 200, r.body);
  conforms('listApplicationInterviews', r);
  const [i] = r.json();
  assert.equal(i.status, 'confirmed');
  assert.ok(i.scheduled.start);
  assert.doesNotMatch(r.body, /link_token/);
});

test('I9 attendance cannot be marked before the interview starts', async () => {
  const id = (await call('GET', `/company/applications/${APP1}/interviews`, 'ownerA')).json()[0].id;
  const r = await call('POST', `/company/interviews/${id}/attendance`, 'ownerA', { attended: false });
  assert.equal(r.statusCode, 422);
  assert.equal(r.json().code, 'interview_not_started');
});

test('I10 the company cancels a confirmed interview: the candidate sees it cancelled, no message goes out, and a new proposal is allowed', async () => {
  const id = (await call('GET', `/company/applications/${APP1}/interviews`, 'ownerA')).json()[0].id;
  assert.equal((await call('POST', `/company/interviews/${id}/cancel`, 'managerA', {})).statusCode, 403);
  assert.equal((await call('POST', `/company/interviews/${id}/cancel`, 'ownerB', {})).statusCode, 404);
  const r = await call('POST', `/company/interviews/${id}/cancel`, 'ownerA', { reason: 'Manager travelling' });
  assert.equal(r.statusCode, 200, r.body);
  conforms('cancelInterview', r);
  assert.equal(r.json().sms, 'in_app');
  assert.equal((await call('POST', `/company/interviews/${id}/cancel`, 'ownerA', {})).json().code, 'interview_not_open');
  assert.equal((await myInterviews())[0]!.status, 'cancelled_by_company');
  assert.equal(outbox.length, 0);
});

test('I11 after a cancellation a fresh interview can be proposed; still nothing is sent', async () => {
  const r = await propose('ownerA', APP1, { slots: [slot(30)], location: 'Office' });
  assert.equal(r.statusCode, 201, r.body);
  assert.equal(r.json().sms, 'in_app');
  assert.equal((await myInterviews())[0]!.status, 'proposed');
  assert.equal(outbox.length, 0);
});

test("I12 a no-show after a confirmed interview opens a reply in the candidate's profile; the answer is once, within 48 hours", async () => {
  const mine = (await myInterviews())[0]!.id;
  const ok = await call('POST', `/me/interviews/${mine}/actions`, 'cand', { action: 'confirm' }); // one slot: no index needed
  assert.equal(ok.json().status, 'confirmed', ok.body);
  await raw.exec(
    `UPDATE app.interviews SET scheduled_slot = tstzrange(now() - interval '2 hours', now() - interval '1 hour') WHERE status = 'confirmed'`,
  );
  const id = (await call('GET', `/company/applications/${APP1}/interviews`, 'ownerA')).json()[0].id;
  assert.equal((await call('POST', `/company/interviews/${id}/attendance`, 'managerA', { attended: false })).statusCode, 403);
  const r = await call('POST', `/company/interviews/${id}/attendance`, 'recruiterA', { attended: false });
  assert.equal(r.statusCode, 200, r.body);
  conforms('markAttendance', r);
  assert.equal(r.json().status, 'no_show');
  assert.equal(r.json().sms, 'in_app');
  assert.ok(Date.parse(r.json().response_due_at) > Date.now() + 47 * 3_600_000);

  assert.deepEqual((await call('GET', '/me/absences', 'cand2')).json(), []);
  const v = await call('GET', '/me/absences', 'cand');
  assert.equal(v.statusCode, 200, v.body);
  conforms('listMyAbsences', v);
  assert.equal(v.json().length, 1);
  assert.equal(v.json()[0].open, true);
  const absence = v.json()[0].id;
  assert.equal((await call('POST', `/me/absences/${absence}/response`, 'cand2', { response: 'other' })).statusCode, 410);
  assert.equal((await call('POST', `/me/absences/${absence}/response`, 'cand', { response: 'sleeping' })).statusCode, 400);
  const a = await call('POST', `/me/absences/${absence}/response`, 'cand', { response: 'emergency', note: 'Family' });
  assert.equal(a.statusCode, 200, a.body);
  conforms('respondToMyAbsence', a);
  assert.equal(a.json().answered, true);
  assert.equal(a.json().open, false);
  const again = await call('POST', `/me/absences/${absence}/response`, 'cand', { response: 'other' });
  assert.equal(again.statusCode, 409);
  assert.equal(again.json().code, 'already_answered');
  assert.equal(outbox.length, 0, 'not one message in the whole flow');
});

test('I13 attendance on another company’s interview is 404; a mark is not repeated', async () => {
  const id = (await call('GET', `/company/applications/${APP1}/interviews`, 'ownerA')).json()[0].id;
  assert.equal((await call('POST', `/company/interviews/${id}/attendance`, 'ownerB', { attended: true })).statusCode, 404);
  assert.equal((await call('POST', `/company/interviews/${id}/attendance`, 'ownerA', { attended: true })).statusCode, 422);
});

test('I14 no absence costs quota: the candidate’s weekly quota is untouched by the no-show', async () => {
  const q = await call('GET', '/me/application-quota', 'cand');
  assert.equal(q.statusCode, 200, q.body);
  assert.equal(q.json().used, quotaBefore);
  assert.ok(quotaBefore >= 0);
});

test('I15 an interview is online (platform and https link) or offline (a place), with an optional dress code', async () => {
  const list = async () => (await call('GET', `/company/applications/${APP1}/interviews`, 'ownerA')).json() as Array<{ id: string; status: string }>;
  for (const i of await list()) {
    if (['proposed', 'confirmed', 'reschedule_requested'].includes(i.status)) await call('POST', `/company/interviews/${i.id}/cancel`, 'ownerA', {});
  }
  const bad = [
    { slots: [slot(48)], mode: 'online' }, // no platform, no link
    { slots: [slot(48)], mode: 'online', platform: 'zoom' }, // no link
    { slots: [slot(48)], mode: 'online', platform: 'zoom', meeting_link: 'http://zoom.us/j/1' }, // not https
    { slots: [slot(48)], mode: 'online', platform: 'skype', meeting_link: 'https://x.test/1' },
    { slots: [slot(48)], mode: 'offline' }, // no place
    { slots: [slot(48)], location: 'x', dress_code: 'pyjamas' },
  ];
  for (const b of bad) assert.equal((await propose('ownerA', APP1, b)).statusCode, 400, JSON.stringify(b));
  const ok = await propose('ownerA', APP1, {
    slots: [slot(48)],
    mode: 'online',
    platform: 'google_meet',
    meeting_link: 'https://meet.google.com/abc-defg-hij',
    dress_code: 'semi_formal',
  });
  assert.equal(ok.statusCode, 201, ok.body);
  const row = (await list()).find((i) => i.status === 'proposed') as unknown as Record<string, unknown>;
  assert.equal(row.mode, 'online');
  assert.equal(row.platform, 'google_meet');
  assert.equal(row.meeting_link, 'https://meet.google.com/abc-defg-hij');
  assert.equal(row.dress_code, 'semi_formal');
});
