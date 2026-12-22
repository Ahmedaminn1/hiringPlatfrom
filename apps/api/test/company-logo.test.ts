// Company logo: the owner uploads one picture, it shows to the public only for a verified company's listed, non-confidential job.
import assert from 'node:assert/strict';
import test, { before } from 'node:test';
import { buildApp } from '../src/app.js';
import { sniffLogo, type FileStore, type StoredFile } from '../src/shared/file-store.js';
import type { Router } from '../src/types.js';
import { makeTestDb, staffToken, testClientIp, JWT_CFG, PEPPER, A, OWNER_A, RECRUITER_A } from './helpers.js';

const stored = new Map<string, StoredFile>();
const files: FileStore = {
  put: async (key, bytes, contentType) => void stored.set(key, { bytes, contentType }),
  get: async (key) => stored.get(key) ?? null,
  delete: async (key) => void stored.delete(key),
};
let app: Router;
let noStore: Router;
let raw: Awaited<ReturnType<typeof makeTestDb>>['raw'];
const auth: Record<string, string> = {};
const OPEN = 'c0ffee00-0000-4000-8000-0000000000a1';
const CONF = 'c0ffee00-0000-4000-8000-0000000000a2';

before(async () => {
  const made = await makeTestDb();
  raw = made.raw;
  const base = { db: made.db, jwt: JWT_CFG, clientIp: testClientIp, otpPepper: PEPPER, sms: { async sendOtp() {}, async sendText() {} } };
  app = buildApp({ ...base, files });
  noStore = buildApp(base);
  auth.ownerA = await staffToken(OWNER_A, A);
  auth.recruiterA = await staffToken(RECRUITER_A, A);
  for (const [id, slug, conf] of [
    [OPEN, 'logo-open', false],
    [CONF, 'logo-conf', true],
  ] as const) {
    await raw.exec(`INSERT INTO app.jobs(id,company_id,slug,category,title,description,city,employment_type,workplace,work_days,start_time,end_time,weekly_hours,salary_min,salary_max,salary_basis,show_salary,confidential,status,published_at,created_by)
      VALUES ('${id}','${A}','${slug}','sales','وظيفة','وصف','القاهرة','full_time','onsite','{0,1,2}','09:00','17:00',40,8000,10000,'net',true,${conf},'published','2026-12-01T10:00:00Z','${OWNER_A}')`);
  }
});

const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4]);
const put = (who: string, bytes: Uint8Array<ArrayBuffer>, target: Router = app) => {
  const f = new FormData();
  f.set('file', new Blob([bytes], { type: 'image/png' }), 'logo.png');
  return target.request('/v1/employer/company/logo', { method: 'PUT', body: f, headers: { authorization: `Bearer ${auth[who]}` } });
};
const getAs = (path: string, who?: string) => app.request(`/v1${path}`, { headers: who ? { authorization: `Bearer ${auth[who]}` } : {} });

test('L1 the type is read from the bytes: PNG, JPEG and WebP pass, SVG and text do not', () => {
  assert.equal(sniffLogo(PNG)?.extension, 'png');
  assert.equal(sniffLogo(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))?.extension, 'jpg');
  const webp = new TextEncoder().encode('RIFF....WEBPVP8 ');
  assert.equal(sniffLogo(webp)?.extension, 'webp');
  assert.equal(sniffLogo(new TextEncoder().encode('<svg onload=alert(1)>')), null);
});

test('L2 only the owner uploads; a wrong type, a big file and a missing store are refused', async () => {
  assert.equal((await put('recruiterA', PNG)).status, 403);
  assert.equal((await put('ownerA', new TextEncoder().encode('<svg onload=alert(1)>'))).status, 422);
  const big = new Uint8Array(1024 * 1024 + 1);
  big.set(PNG);
  assert.equal((await put('ownerA', big)).status, 413);
  assert.equal((await put('ownerA', PNG, noStore)).status, 503);
  assert.equal(stored.size, 0);
});

test('L3 a verified company shows its logo on a listed job, never on a confidential one, and the file is served safely', async () => {
  assert.equal((await getAs(`/public/jobs/${OPEN}/logo`)).status, 404); // no logo yet
  assert.equal((await put('ownerA', PNG)).status, 200);
  assert.equal(stored.size, 1);
  const mine = (await (await getAs('/employer/company/logo', 'recruiterA')).json()) as {
    has_logo: boolean;
    verified: boolean;
    can_edit: boolean;
  };
  assert.deepEqual(mine, { has_logo: true, verified: true, can_edit: false, name: 'A' });
  const owner = (await (await getAs('/employer/company/logo', 'ownerA')).json()) as { can_edit: boolean };
  assert.equal(owner.can_edit, true);
  const list = (await (await getAs('/public/jobs')).json()) as { items: Array<{ id: string; has_logo: boolean }> };
  assert.equal(list.items.find((j) => j.id === OPEN)?.has_logo, true);
  assert.equal(list.items.find((j) => j.id === CONF)?.has_logo, false);
  const img = await getAs(`/public/jobs/${OPEN}/logo`);
  assert.equal(img.status, 200);
  assert.equal(img.headers.get('content-type'), 'image/png');
  assert.equal(img.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(img.headers.get('cache-control'), 'public, no-cache'); // a replaced logo shows at once
  const etag = img.headers.get('etag') as string;
  assert.ok(etag);
  const again = await app.request(`/v1/public/jobs/${OPEN}/logo`, { headers: { 'if-none-match': etag } });
  assert.equal(again.status, 304);
  assert.equal((await getAs(`/public/jobs/${CONF}/logo`)).status, 404);
  assert.equal((await getAs('/employer/company/logo/file', 'recruiterA')).status, 200);
});

test('L4 an unverified company has no public logo, and replacing or removing the logo queues the old object for deletion', async () => {
  await raw.exec(`UPDATE app.companies SET verification = 'pending' WHERE id = '${A}'`);
  assert.equal((await getAs(`/public/jobs/${OPEN}/logo`)).status, 404);
  const list = (await (await getAs('/public/jobs')).json()) as { items: Array<{ id: string; has_logo: boolean }> };
  assert.equal(list.items.find((j) => j.id === OPEN)?.has_logo, false);
  assert.equal(((await (await getAs('/employer/company/logo', 'ownerA')).json()) as { verified: boolean }).verified, false);
  await raw.exec(`UPDATE app.companies SET verification = 'verified' WHERE id = '${A}'`);
  const first = [...stored.keys()][0]!;
  assert.equal((await put('ownerA', PNG)).status, 200); // replaces
  const queued = (await raw.query<{ storage_key: string }>('SELECT storage_key FROM app.storage_deletions')).rows.map((r) => r.storage_key);
  assert.ok(queued.includes(first));
  const gone = await app.request('/v1/employer/company/logo', { method: 'DELETE', headers: { authorization: `Bearer ${auth.ownerA}` } });
  assert.equal(gone.status, 200);
  assert.equal((await getAs(`/public/jobs/${OPEN}/logo`)).status, 404);
});

test('L5 contact details: the owner saves them, anyone in the team reads them, listed jobs show them to the public, a confidential job does not', async () => {
  const put = (who: string, body: unknown) =>
    app.request('/v1/employer/company/contact', {
      method: 'PUT',
      body: JSON.stringify(body),
      headers: { authorization: `Bearer ${auth[who]}`, 'content-type': 'application/json' },
    });
  const body = { phone: '+20 100 123 4567', email: 'hr@example.test', address: 'المعادي، القاهرة', lat: 29.96, lng: 31.25 };
  assert.equal((await put('recruiterA', body)).status, 403); // only the owner
  for (const bad of [
    { ...body, phone: 'abc' },
    { ...body, email: 'not-an-email' },
    { ...body, lat: 50, lng: 31 }, // outside Egypt
    { ...body, lat: 29.9, lng: null }, // a point needs both numbers
    { ...body, website: 'javascript:alert(1)' },
    { ...body, size_band: '5 people' },
    { ...body, founded_year: 1850 },
  ])
    assert.equal((await put('ownerA', bad)).status, 400, JSON.stringify(bad));
  const profile = { website: 'https://example.test', founded_year: 2010, size_band: '51-200', industry: 'تصنيع وتغليف' };
  assert.equal((await put('ownerA', { ...body, ...profile })).status, 200);
  const mine = (await (await getAs('/employer/company/contact', 'recruiterA')).json()) as Record<string, unknown>;
  assert.equal(mine.email, 'hr@example.test');
  assert.equal(mine.can_edit, false);
  for (const [k, v] of Object.entries(profile)) assert.equal(mine[k], v, k);
  const job = (await (await getAs('/public/jobs/logo-open')).json()) as { company_contact: Record<string, unknown> | null };
  assert.equal(job.company_contact?.phone, null); // phone and email stay with the company
  assert.equal(job.company_contact?.address, 'المعادي، القاهرة');
  assert.equal(job.company_contact?.lat, 29.96);
  assert.equal(job.company_contact?.website, 'https://example.test');
  assert.equal(job.company_contact?.founded_year, 2010);
  assert.equal(job.company_contact?.size_band, '51-200');
  const hidden = (await (await getAs('/public/jobs/logo-conf')).json()) as { company_contact: unknown };
  assert.equal(hidden.company_contact, null); // a confidential job shows nothing about the company
  const page = (await (await getAs(`/public/jobs/${OPEN}/company`)).json()) as { contact: { email: string | null } | null };
  assert.equal(page.contact?.email, null);
  assert.equal((await put('ownerA', { phone: '', email: '', address: '', lat: null, lng: null })).status, 200); // clearing works
  const cleared = (await (await getAs('/public/jobs/logo-open')).json()) as { company_contact: Record<string, unknown> | null };
  assert.equal(cleared.company_contact?.phone ?? null, null);
});

test('L-cover the owner uploads a cover (up to 2 MB); the public sees it only on a listed job of a verified company', async () => {
  const putCover = (who: string, bytes: Uint8Array<ArrayBuffer>) => {
    const f = new FormData();
    f.set('file', new Blob([bytes], { type: 'image/png' }), 'cover.png');
    return app.request('/v1/employer/company/cover', { method: 'PUT', body: f, headers: { authorization: `Bearer ${auth[who]}` } });
  };
  assert.equal((await getAs(`/public/jobs/${OPEN}/cover`)).status, 404);
  assert.equal((await putCover('recruiterA', PNG)).status, 403);
  const big = new Uint8Array(2 * 1024 * 1024 + 1);
  big.set(PNG);
  assert.equal((await putCover('ownerA', big)).status, 413);
  const mid = new Uint8Array(1024 * 1024 + 1);
  mid.set(PNG);
  assert.equal((await putCover('ownerA', mid)).status, 200, 'a cover may be larger than a logo');
  const mine = (await (await getAs('/employer/company/cover', 'ownerA')).json()) as {
    has_cover: boolean;
    verified: boolean;
    can_edit: boolean;
  };
  assert.deepEqual(mine, { has_cover: true, verified: true, can_edit: true });
  assert.equal((await getAs(`/public/jobs/${OPEN}/cover`)).status, 200);
  assert.equal((await getAs(`/public/jobs/${CONF}/cover`)).status, 404, 'never on a confidential job');
  const company = (await (await getAs(`/public/jobs/${OPEN}/company`)).json()) as { has_cover: boolean };
  assert.equal(company.has_cover, true);
  assert.equal(
    (await app.request('/v1/employer/company/cover', { method: 'DELETE', headers: { authorization: `Bearer ${auth.ownerA}` } })).status,
    200,
  );
  assert.equal((await getAs(`/public/jobs/${OPEN}/cover`)).status, 404);
});
