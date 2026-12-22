// GET /v1/public/jobs: anyone can read published jobs; nothing private leaks; filters, facets and paging work.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { buildApp } from '../src/app.js';
import { inject, testClientIp, JWT_CFG, PEPPER, makeTestDb, A, B, OWNER_A } from './helpers.js';
import type { Router } from '../src/types.js';

let app: Router;
interface Page { items: Array<Record<string, unknown> & { slug: string }>; facets: Record<string, Record<string, number>>; next_cursor: string | null }
const job = (slug: string, o: { company?: string; category?: string; city?: string; type?: string; place?: string; status?: string; show?: boolean; conf?: boolean; at: string; exp?: string }) =>
  `INSERT INTO app.jobs(company_id,slug,category,title,description,city,employment_type,workplace,work_days,start_time,end_time,weekly_hours,salary_min,salary_max,salary_basis,show_salary,confidential,status,published_at,expires_at,created_by)
   VALUES ('${o.company ?? A}','${slug}','${o.category ?? 'sales'}','وظيفة ${slug}','وصف ${slug} مبيعات','${o.city ?? 'القاهرة'}','${o.type ?? 'full_time'}','${o.place ?? 'onsite'}','{0,1,2,3,4}','09:00','17:00',40,
           8000,10000,'net',${o.show ?? false},${o.conf ?? false},'${o.status ?? 'published'}',${o.status === 'draft' ? 'NULL' : `'${o.at}'`},${o.exp ? `'${o.exp}'` : 'NULL'},'${OWNER_A}');`;

before(async () => {
  const { db, raw } = await makeTestDb();
  await raw.exec([
    job('j-open-1', { at: '2026-12-01T10:00:00Z', show: true }),
    job('j-open-2', { at: '2026-12-02T10:00:00Z', category: 'design', city: 'الجيزة', place: 'remote', conf: true }),
    job('j-open-3', { at: '2026-12-03T10:00:00Z', type: 'part_time', company: B }),
    job('j-draft', { at: '2026-12-04T10:00:00Z', status: 'draft' }),
    job('j-expired', { at: '2026-11-01T10:00:00Z', exp: '2026-11-15T10:00:00Z' }),
    `UPDATE app.jobs SET gender_pref = 'female' WHERE slug = 'j-open-1';`,
  ].join('\n'));
  app = buildApp({ db, jwt: JWT_CFG, clientIp: testClientIp, otpPepper: PEPPER, sms: { async sendOtp() {} , async sendText() {} } });
});
const get = async (qs = '') => { const r = await inject(app, { method: 'GET', url: `/v1/public/jobs${qs}`, headers: {} }); return { status: r.statusCode, body: r.json() as Page }; };

test('P1 works without a token and lists only published, unexpired jobs, newest first', async () => {
  const { status, body } = await get();
  assert.equal(status, 200);
  assert.deepEqual(body.items.map((j: { slug: string }) => j.slug), ['j-open-3', 'j-open-2', 'j-open-1']);
  assert.equal(body.next_cursor, null);
});

test('P2 hides what the company chose to hide: salary and a confidential name', async () => {
  const { body } = await get();
  const by = Object.fromEntries(body.items.map((j) => [j.slug, j])) as Record<string, Record<string, unknown>>;
  assert.deepEqual(by['j-open-1']!.salary, { min: 8000, max: 10000, basis: 'net' });
  assert.equal(by['j-open-1']!.company_name, 'A');
  assert.equal(by['j-open-2']!.salary, null);
  assert.equal(by['j-open-2']!.company_name, null);
});

test('P3 shows only what the spec says a visitor may see (no internal fields)', async () => {
  const { body } = await get();
  const keys = Object.keys(body.items[0]!).sort();
  assert.deepEqual(keys, ['applicants', 'area', 'category', 'city', 'company_name', 'description', 'employment_type', 'expires_at', 'gender_pref', 'has_logo', 'id', 'industry', 'published_at', 'salary', 'schedule', 'slug', 'title', 'typical_response_days', 'workplace']);
  assert.deepEqual(body.items[0]!.schedule, { work_days: [0, 1, 2, 3, 4], shift: 'none', start_time: '09:00', end_time: '17:00', weekly_hours: 40 });
});

test('P4 filters combine, and facets count what the filters match', async () => {
  let r = (await get('?category=design')).body;
  assert.deepEqual(r.items.map((j: { slug: string }) => j.slug), ['j-open-2']);
  assert.deepEqual(r.facets.category, { design: 1 });
  r = (await get('?employment_type=part_time&city=' + encodeURIComponent('القاهرة'))).body;
  assert.deepEqual(r.items.map((j: { slug: string }) => j.slug), ['j-open-3']);
  r = (await get('?q=' + encodeURIComponent('وظيفة j-open-1'))).body;
  assert.deepEqual(r.items.map((j: { slug: string }) => j.slug), ['j-open-1']);
  r = (await get()).body;
  assert.deepEqual(r.facets.workplace, { onsite: 2, remote: 1 });
  assert.equal(Object.values(r.facets.city as Record<string, number>).reduce((a, b) => a + b, 0), 3);
});

test('P5 a search text with SQL wildcard characters matches them literally, not as a pattern', async () => {
  assert.deepEqual((await get('?q=%25')).body.items, []);
  assert.deepEqual((await get('?q=_')).body.items, []);
});

test('P5b each word is looked for on its own, in the title, description and company, with Arabic spellings read alike', async () => {
  const slugs = async (q: string) => (await get('?q=' + encodeURIComponent(q))).body.items.map((j) => j.slug);
  assert.deepEqual(await slugs('مبيعات j-open-1'), ['j-open-1']); // words from two places, in any order
  assert.deepEqual(await slugs('وظيفه j-open-3'), ['j-open-3']); // ه typed for ة
  assert.deepEqual(await slugs('وظ j-open-3'), ['j-open-3']); // half a word, while still typing
  assert.deepEqual(await slugs('j-open-1 مفيش'), []);
  assert.deepEqual(await slugs('بيعات'), []); // the middle of a word is not a match
  assert.deepEqual(await slugs('open-1'), ['j-open-1']);
});

test('P5c a job with the words in its title comes before newer ones that only mention them, also across pages', async () => {
  const q = 'q=' + encodeURIComponent('j open 1 مبيعات');
  assert.deepEqual((await get('?' + q)).body.items.map((j) => j.slug), ['j-open-1']);
  const both = 'q=' + encodeURIComponent('وصف open');
  const all = (await get('?' + both)).body.items.map((j) => j.slug);
  assert.deepEqual(all, ['j-open-3', 'j-open-2', 'j-open-1']); // "open" is in every title, so newest first
  const ranked = (await get('?q=' + encodeURIComponent('j'))).body.items.map((j) => j.slug);
  const first = (await get('?limit=1&q=j')).body;
  const second = (await get(`?limit=1&q=j&cursor=${first.next_cursor}`)).body;
  assert.deepEqual([first.items[0]!.slug, second.items[0]!.slug], ranked.slice(0, 2));
});

test('P6 paging walks every job once with a cursor', async () => {
  const seen: string[] = [];
  let cursor: string | null = null;
  for (let i = 0; i < 5; i++) {
    const { body } = await get(`?limit=1${cursor ? `&cursor=${cursor}` : ''}`);
    seen.push(...body.items.map((j: { slug: string }) => j.slug));
    cursor = body.next_cursor;
    if (!cursor) break;
  }
  assert.deepEqual(seen, ['j-open-3', 'j-open-2', 'j-open-1']);
});

test('P7 bad input is a 400 problem, never a 500', async () => {
  for (const qs of ['?limit=0', '?limit=101', '?limit=abc', '?category=nope', '?cursor=not-a-cursor', '?cursor=' + Buffer.from('{"p":"x","i":"y"}').toString('base64url')]) {
    const r = await inject(app, { method: 'GET', url: `/v1/public/jobs${qs}`, headers: {} });
    assert.equal(r.statusCode, 400, qs);
    assert.match(String(r.headers['content-type']), /application\/problem\+json/);
  }
});

test('P8 the result says how many jobs match, and a minimum salary and a posted-within window narrow the list', async () => {
  const all = (await get()).body as Page & { total: number };
  assert.equal(all.total, 3);
  const rich = (await get('?min_salary=9000')).body as Page & { total: number };
  assert.deepEqual(rich.items.map((j) => j.slug), ['j-open-1']); // only a shown salary counts: the other two hide theirs
  assert.equal(rich.total, 1);
  const none = (await get('?min_salary=20000')).body as Page & { total: number };
  assert.equal(none.items.length, 0);
  assert.equal(none.total, 0);
  const fresh = (await get('?posted=1')).body as Page & { total: number };
  assert.equal(fresh.items.length, 0); // every fixture is older than a day
  assert.equal((await get('?posted=3')).status, 400);
  assert.equal((await get('?min_salary=abc')).status, 400);
});

test('P9 the company page opens from a listed job, shows only that company\'s open non-confidential jobs, and never from a confidential one', async () => {
  const { body } = await get();
  const id = (slug: string) => body.items.find((j) => j.slug === slug)!.id as string;
  const co = async (jobId: string) => inject(app, { method: 'GET', url: `/v1/public/jobs/${jobId}/company`, headers: {} });
  const a = await co(id('j-open-1'));
  assert.equal(a.statusCode, 200);
  const page = a.json() as { name: string; open_jobs: number; jobs: Array<{ slug: string }>; id?: unknown };
  assert.equal(page.name, 'A');
  assert.equal(page.open_jobs, 1);
  assert.deepEqual(page.jobs.map((j) => j.slug), ['j-open-1']); // the confidential one and other companies' jobs stay out
  assert.equal(page.id, undefined);
  assert.equal((await co(id('j-open-2'))).statusCode, 404); // confidential job: no company page
  assert.equal((await co('00000000-0000-4000-8000-000000000000')).statusCode, 404);
  assert.equal((await co('not-an-id')).statusCode, 404);
  assert.equal(((await co(id('j-open-3'))).json() as { jobs: unknown[] }).jobs.length, 1);
});

test('P-gender shows who the job is for on the list and the job page, any when the company set nothing', async () => {
  const { body } = await get();
  const by = (slug: string) => body.items.find((i) => i.slug === slug);
  assert.equal(by('j-open-1')?.gender_pref, 'female');
  assert.equal(by('j-open-3')?.gender_pref, 'any');
  const one = await inject(app, { method: 'GET', url: '/v1/public/jobs/j-open-1', headers: {} });
  assert.equal((one.json() as { gender_pref: string }).gender_pref, 'female');
});

test('P-gender-filter a gender keeps the jobs for it and the jobs for both, and the counts follow', async () => {
  const slugs = (r: Page) => r.items.map((j) => j.slug);
  const men = (await get('?gender=male')).body;
  assert.deepEqual(slugs(men), ['j-open-3', 'j-open-2']);
  assert.equal(Object.values(men.facets.category ?? {}).reduce((a, b) => a + b, 0), 2);
  const women = (await get('?gender=female')).body;
  assert.deepEqual(slugs(women), ['j-open-3', 'j-open-2', 'j-open-1']);
  assert.equal((await get('?gender=other')).status, 400);
});
