// Saved jobs: a candidate saves a listed job, lists and removes it; nobody else sees it, and a closed job stays on the list with a flag.
import assert from 'node:assert/strict';
import test, { before } from 'node:test';
import { buildApp } from '../src/app.js';
import type { Router } from '../src/types.js';
import { makeTestDb, candidateToken, staffToken, testClientIp, JWT_CFG, PEPPER, A, OWNER_A, CAND } from './helpers.js';

const OPEN = 'c0ffee00-0000-4000-8000-0000000000b1';
const SECOND = 'c0ffee00-0000-4000-8000-0000000000b2';
const DRAFT = 'c0ffee00-0000-4000-8000-0000000000b3';
const OTHER = 'c0ffee00-0000-4000-8000-0000000000c9';
let app: Router;
let raw: Awaited<ReturnType<typeof makeTestDb>>['raw'];
const auth: Record<string, string> = {};

before(async () => {
  const made = await makeTestDb();
  raw = made.raw;
  app = buildApp({ db: made.db, jwt: JWT_CFG, clientIp: testClientIp, otpPepper: PEPPER, sms: { async sendOtp() {}, async sendText() {} } });
  auth.cand = await candidateToken();
  auth.owner = await staffToken(OWNER_A, A);
  for (const [id, slug, status] of [
    [OPEN, 'sv-open', 'published'],
    [SECOND, 'sv-second', 'published'],
    [DRAFT, 'sv-draft', 'draft'],
  ] as const) {
    await raw.exec(`INSERT INTO app.jobs(id,company_id,slug,category,title,description,city,employment_type,workplace,work_days,start_time,end_time,weekly_hours,salary_min,salary_max,salary_basis,show_salary,confidential,status,published_at,created_by)
      VALUES ('${id}','${A}','${slug}','sales','وظيفة ${slug}','وصف','القاهرة','full_time','onsite','{0,1,2}','09:00','17:00',40,8000,10000,'net',true,false,'${status}',${status === 'published' ? "'2026-12-01T10:00:00Z'" : 'NULL'},'${OWNER_A}')`);
  }
  await raw.exec(`INSERT INTO app.candidates(id,full_name,phone_e164,phone_verified_at) VALUES ('${OTHER}','Other','+201100000099',now())`);
});

const call = (method: string, path: string, who = 'cand') =>
  app.request(`/v1${path}`, { method, headers: { authorization: `Bearer ${auth[who]}` } });
const list = async (who = 'cand') => ((await (await call('GET', '/me/saved-jobs', who)).json()) as { items: Array<{ id: string; listed: boolean; company_name: string | null }> }).items;

test('SV1 only a candidate saves; only a listed job can be saved; saving twice is fine', async () => {
  assert.equal((await call('PUT', `/me/saved-jobs/${OPEN}`, 'owner')).status, 403);
  assert.equal((await call('PUT', `/me/saved-jobs/${DRAFT}`)).status, 404);
  assert.equal((await call('PUT', `/me/saved-jobs/${OPEN}`)).status, 200);
  assert.equal((await call('PUT', `/me/saved-jobs/${OPEN}`)).status, 200);
  assert.equal((await list()).length, 1);
});

test('SV2 the list is the candidate\'s own, newest first, and the ids route says which of a page are saved', async () => {
  await call('PUT', `/me/saved-jobs/${SECOND}`);
  assert.deepEqual((await list()).map((j) => j.id), [SECOND, OPEN]);
  assert.equal((await call('GET', '/me/saved-jobs', 'owner')).status, 403);
  const ids = (await (await call('GET', `/me/saved-jobs/ids?ids=${OPEN},${DRAFT},not-an-id`)).json()) as { ids: string[] };
  assert.deepEqual(ids.ids, [OPEN]);
});

test('SV3 a closed job stays on the list with listed=false and no company name; removing works', async () => {
  await raw.exec(`UPDATE app.jobs SET status = 'closed' WHERE id = '${OPEN}'`);
  const open = (await list()).find((j) => j.id === OPEN);
  assert.equal(open?.listed, false);
  assert.equal(open?.company_name, null);
  assert.equal((await call('DELETE', `/me/saved-jobs/${OPEN}`)).status, 200);
  assert.deepEqual((await list()).map((j) => j.id), [SECOND]);
});

test('SV4 a limit of 100 saved jobs', async () => {
  const rows = (await raw.query<{ n: number }>("SELECT count(*)::int AS n FROM app.saved_jobs WHERE candidate_id = '" + CAND + "'")).rows[0]!.n;
  assert.equal(rows, 1);
  // fill the list up to 100
  for (let i = 0; i < 99; i++) {
    const id = `c0ffee00-0000-4000-8000-${String(100000000000 + i)}`;
    await raw.exec(`INSERT INTO app.jobs(id,company_id,slug,category,title,description,city,employment_type,workplace,work_days,start_time,end_time,weekly_hours,salary_min,salary_max,salary_basis,show_salary,confidential,status,published_at,created_by)
      VALUES ('${id}','${A}','sv-fill-${i}','sales','x','y','القاهرة','full_time','onsite','{0}','09:00','17:00',40,1,2,'net',true,false,'published','2026-12-01T10:00:00Z','${OWNER_A}');
      INSERT INTO app.saved_jobs(candidate_id, job_id) VALUES ('${CAND}','${id}')`);
  }
  assert.equal((await call('PUT', `/me/saved-jobs/${OPEN}`)).status, 404); // closed now
  await raw.exec(`UPDATE app.jobs SET status = 'published' WHERE id = '${OPEN}'`);
  const over = await call('PUT', `/me/saved-jobs/${OPEN}`);
  assert.equal(over.status, 409);
  assert.equal(((await over.json()) as { code: string }).code, 'too_many_saved_jobs');
});
