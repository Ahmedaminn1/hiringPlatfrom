// The CV page: anyone leaves a CV or a link with no account, only the platform's team reads it.
import assert from 'node:assert/strict';
import test, { before, beforeEach } from 'node:test';
import type { PGlite } from '@electric-sql/pglite';
import { checkRequestBody, checkResponse, loadSpec } from '@hiring/contracts';
import { buildApp } from '../src/app.js';
import type { Db } from '../src/db/session.js';
import { sniffCv, type FileStore, type StoredFile } from '../src/shared/file-store.js';
import { turnstile } from '../src/shared/turnstile.js';
import type { Router } from '../src/types.js';
import { candidateToken, makeTestDb, staffToken, testClientIp, token, JWT_CFG, PEPPER, A, OWNER_A } from './helpers.js';

const ADMIN = 'ad000000-0000-0000-0000-0000000000f1';
const spec = loadSpec();
const op = (id: string) => spec.operations.find((o) => o.operationId === id)!;
const stored = new Map<string, StoredFile>();
const files: FileStore = {
  put: async (key, bytes, contentType) => void stored.set(key, { bytes, contentType }),
  get: async (key) => stored.get(key) ?? null,
  delete: async (key) => void stored.delete(key),
};
let app: Router;
let raw: PGlite;
let base: Parameters<typeof buildApp>[0];
let admin = '';

const text = (s: string) => new TextEncoder().encode(s);
const join = (...parts: Uint8Array[]) => new Uint8Array(parts.flatMap((p) => [...p]));
const wide = (s: string) => new Uint8Array([...s].flatMap((ch) => [ch.charCodeAt(0), 0]));
const ZIP = new Uint8Array([0x50, 0x4b, 0x03, 0x04]);
const OLE = new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
const PDF = text('%PDF-1.4 synthetic');
const DOCX = join(ZIP, text('[Content_Types].xml word/document.xml'));
const DOC = join(OLE, new Uint8Array(64), wide('Root Entry'), wide('WordDocument'));

before(async () => {
  const made = await makeTestDb();
  raw = made.raw;
  base = { db: made.db, jwt: JWT_CFG, clientIp: testClientIp, otpPepper: PEPPER, sms: { async sendOtp() {}, async sendText() {} } };
  app = buildApp({ ...base, files });
  await raw.exec(`INSERT INTO app.admin_users(id, full_name, email) VALUES ('${ADMIN}', 'Admin', 'admin@cv.test')`);
  admin = await token({ actor_kind: 'admin', sub: ADMIN });
});
beforeEach(async () => {
  stored.clear();
  await raw.exec('DELETE FROM app.cv_leads; DELETE FROM app.cv_lead_tries; DELETE FROM app.storage_deletions;');
});

const GOOD = {
  full_name: 'منى التجريبية',
  phone: '+201000000001',
  email: 'mona@cv.test',
  category: 'sales',
  governorate: 'القاهرة',
  consent_version: 'cv-form-v1',
};
interface Extra {
  file?: { bytes: Uint8Array; name?: string } | null;
  ip?: string;
  to?: Router;
}
async function send(values: Record<string, string>, { file = { bytes: PDF }, ip = '10.1.1.1', to = app }: Extra = {}) {
  const body = new FormData();
  for (const [k, v] of Object.entries({ ...GOOD, ...values })) body.set(k, v);
  if (file) body.set('file', new Blob([new Uint8Array(file.bytes)], { type: 'application/pdf' }), file.name ?? 'cv.pdf');
  const res = await to.request('/v1/public/cv-leads', { method: 'POST', body, headers: { 'x-test-ip': ip } });
  const answer = await res.text();
  return { status: res.status, code: answer ? (JSON.parse(answer) as { code: string }).code : '' };
}
const ask = (method: string, path: string, bearer: string = admin, body?: unknown) =>
  app.request(`/v1/admin/cv-leads${path}`, {
    method,
    headers: { authorization: `Bearer ${bearer}`, ...(body ? { 'content-type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
interface Page {
  items: { id: string; full_name: string; category: string | null; category_other: string | null; has_cv: boolean; status: string; file_name: string | null; link: string | null }[];
  next_cursor: string | null;
  total: number;
  new_total: number;
}
const list = async (query = ''): Promise<Page> => {
  const res = await ask('GET', query);
  const page = (await res.json()) as Page;
  assert.equal(res.status, 200, JSON.stringify(page));
  const v = checkResponse(op('listCvLeads'), 200, 'application/json', page);
  assert.ok(v.ok, v.errors.join('; '));
  return page;
};
const names = async (query: string) => (await list(query)).items.map((i) => i.full_name).sort();
const rows = async () => (await raw.query<{ n: number }>('SELECT count(*)::int AS n FROM app.cv_leads')).rows[0]!.n;

test('L1 a CV with no account is stored, and the admin sees who sent it but never where the file is', async () => {
  assert.ok(checkRequestBody(op('createCvLead'), 'multipart/form-data', GOOD).ok);
  const r = await send({ experience: '0-2', expected_salary: '9000', message: ' متاحة فورًا ' }, { file: { bytes: PDF, name: 'سيرة منى.pdf' } });
  assert.deepEqual(r, { status: 202, code: '' });
  assert.equal(stored.size, 1);
  assert.match([...stored.keys()][0]!, /^cv-leads\/[0-9a-f-]{36}\.pdf$/);
  const page = await list();
  assert.equal(page.total, 1);
  assert.equal(page.new_total, 1);
  assert.ok(!JSON.stringify(page).includes('cv-leads/'), 'the storage key never leaves the API');
  const lead = page.items[0] as unknown as Record<string, unknown>;
  assert.deepEqual(lead, {
    ...GOOD,
    id: lead.id,
    created_at: lead.created_at,
    sent_at: lead.sent_at,
    experience: '0-2',
    expected_salary: 9000,
    message: 'متاحة فورًا',
    category_other: null,
    link: null,
    file_name: 'سيرة منى.pdf',
    has_cv: true,
    status: 'new',
    interview_at: null,
    stage_label: null,
    note: null,
    history: [],
  });
});

test('L2 the file is told from its content: PDF, Word and pictures pass, anything else is refused and not stored', async () => {
  const jpg = join(new Uint8Array([0xff, 0xd8, 0xff]), text('x'));
  const png = join(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), text('x'));
  for (const [bytes, extension] of [
    [PDF, 'pdf'],
    [join(text('\n\n'), PDF), 'pdf'],
    [DOCX, 'docx'],
    [DOC, 'doc'],
    [jpg, 'jpg'],
    [png, 'png'],
  ] as const) {
    assert.equal(sniffCv(bytes)?.extension, extension);
  }
  for (const [what, bytes] of [
    ['a page', text('<script>alert(1)</script>')],
    ['a plain zip', join(ZIP, text('setup.exe'))],
    ['an Excel file', join(ZIP, text('xl/workbook.xml'))],
    ['an old Excel file', join(OLE, new Uint8Array(64), wide('Workbook'))],
    ['a program', text('MZ....')],
    ['a PDF word far inside', join(new Uint8Array(2000), PDF)],
  ] as const) {
    assert.equal(sniffCv(bytes), null, what);
    assert.deepEqual(await send({}, { file: { bytes } }), { status: 422, code: 'cv_type_not_allowed' }, what);
  }
  const big = new Uint8Array(5 * 1024 * 1024 + 1);
  big.set(PDF);
  assert.equal((await send({}, { file: { bytes: big } })).status, 413);
  assert.equal(stored.size, 0);
  assert.equal(await rows(), 0);
  assert.equal((await send({}, { file: { bytes: big.slice(0, -1) } })).status, 202, 'exactly 5 MB');
  assert.equal([...stored.values()][0]?.bytes.byteLength, 5 * 1024 * 1024);
});

test('L3 a link can stand for the file; with neither, or with a wrong value, nothing is kept', async () => {
  assert.deepEqual(await send({}, { file: null }), { status: 422, code: 'cv_or_link_required' });
  const wrongs: Record<string, string>[] = [
    { full_name: ' م ' },
    { phone: '01000000001' },
    { email: 'mona' },
    { category: 'astronaut' },
    { governorate: 'cairo' },
    { experience: '7' },
    { expected_salary: '0' },
    { expected_salary: '1000001' },
    { expected_salary: '9,000' },
    { link: 'javascript:alert(1)' },
    { link: 'https://' },
    { message: 'x'.repeat(2001) },
    { consent_version: '' },
    { consent_version: 'cv-form-v2' },
  ];
  for (const wrong of wrongs) assert.equal((await send(wrong)).status, 400, JSON.stringify(wrong));
  assert.equal(await rows(), 0);
  assert.equal(stored.size, 0);
  assert.equal((await send({ category: 'other', link: 'https://www.linkedin.com/in/mona' }, { file: null })).status, 202);
  const { items } = await list();
  assert.deepEqual([items[0]!.has_cv, items[0]!.category, items[0]!.link], [false, null, 'https://www.linkedin.com/in/mona']);
});

test('L3b a field that is not in the list is kept in their words, and only then', async () => {
  const link = { link: 'https://www.linkedin.com/in/mona' };
  const kept = async () => {
    const [row] = (await list()).items;
    return [row!.category, row!.category_other];
  };
  for (const category_other of ['م', 'x'.repeat(81)]) assert.equal((await send({ category: 'other', category_other })).status, 400);
  assert.equal((await send({ ...link, category: 'other', category_other: ' مصمم ديكور ' }, { file: null })).status, 202);
  assert.deepEqual(await kept(), [null, 'مصمم ديكور']);
  assert.equal((await send({ ...link, category: 'sales', category_other: 'مصمم ديكور' }, { file: null })).status, 202);
  assert.deepEqual(await kept(), ['sales', null], 'a listed field clears the words');
  // A page opened before it asked for them.
  assert.equal((await send({ ...link, category: 'other' }, { file: null })).status, 202);
  assert.deepEqual(await kept(), [null, null]);
});

test('L4 a program that fills the hidden field is told yes and leaves nothing', async () => {
  assert.equal((await send({ website: 'https://spam.test' })).status, 202);
  assert.equal(await rows(), 0);
  assert.equal(stored.size, 0);
});

test('L5 with Turnstile on, a form without a good answer is refused before anything is counted or stored', async () => {
  const seen: [string, string][] = [];
  const guarded = buildApp({ ...base, files, botCheck: async (answer, ip) => (seen.push([answer, ip]), answer === 'good') });
  assert.deepEqual(await send({}, { to: guarded }), { status: 422, code: 'bot_check_failed' });
  assert.deepEqual(await send({ 'cf-turnstile-response': 'bad' }, { to: guarded }), { status: 422, code: 'bot_check_failed' });
  assert.equal(stored.size, 0);
  assert.equal((await raw.query('SELECT 1 FROM app.cv_lead_tries')).rows.length, 0);
  assert.equal((await send({ 'cf-turnstile-response': 'good' }, { to: guarded, ip: '10.1.1.9' })).status, 202);
  assert.deepEqual(seen, [
    ['', '10.1.1.1'],
    ['bad', '10.1.1.1'],
    ['good', '10.1.1.9'],
  ]);
});

test('L5b only a clear yes from Cloudflare passes', async () => {
  const sent: unknown[] = [];
  const says = (res: () => Response | Promise<Response>) =>
    turnstile('the-secret', (async (url: string, init: RequestInit) => {
      sent.push([url, JSON.parse(String(init.body))]);
      return res();
    }) as unknown as typeof fetch);
  assert.equal(await says(() => Response.json({ success: true }))('answer', '10.0.0.1'), true);
  assert.deepEqual(sent[0], [
    'https://challenges.cloudflare.com/turnstile/v0/siteverify',
    { secret: 'the-secret', response: 'answer', remoteip: '10.0.0.1' },
  ]);
  assert.equal(await says(() => Response.json({ success: true }))('answer', 'unknown'), true);
  assert.deepEqual((sent[1] as unknown[])[1], { secret: 'the-secret', response: 'answer' });
  assert.equal(await says(() => Response.json({ success: false }))('answer', '10.0.0.1'), false);
  assert.equal(await says(() => Response.json({ success: 'true' }))('answer', '10.0.0.1'), false);
  assert.equal(await says(() => Response.json({ success: true }, { status: 500 }))('answer', '10.0.0.1'), false);
  assert.equal(await says(() => new Response('<html>'))('answer', '10.0.0.1'), false);
  assert.equal(await says(() => Promise.reject(new Error('down')))('answer', '10.0.0.1'), false);
  const asked = sent.length;
  assert.equal(await says(() => Response.json({ success: true }))('', '10.0.0.1'), false);
  assert.equal(sent.length, asked, 'an empty answer is not even asked about');
});

test('L6 one phone sends five times a day; the sixth stores no file, and only hashes are kept', async () => {
  for (let i = 1; i <= 5; i++) assert.equal((await send({ email: `m${i}@cv.test` }, { ip: `10.2.0.${i}` })).status, 202);
  assert.deepEqual(await send({ email: 'm6@cv.test' }, { ip: '10.2.0.6' }), { status: 429, code: 'too_many_requests' });
  assert.equal(stored.size, 5);
  assert.equal((await send({ phone: '+201000000002' }, { ip: '10.2.0.6' })).status, 202);
  const kept = (await raw.query<{ who: string }>('SELECT who FROM app.cv_lead_tries')).rows.map((r) => r.who);
  assert.ok(kept.every((w) => /^(phone|ip):[0-9a-f]{64}$/.test(w)));
});

test('L7 the file goes when the row cannot be written, and a form with a file needs a place to put it', async () => {
  const db: Db = {
    transaction: (fn) =>
      base.db.transaction((tx) =>
        fn({ query: (sql, params) => (sql.includes('cv_lead_save') ? Promise.reject(new Error('down')) : tx.query(sql, params)) }),
      ),
  };
  assert.equal((await send({}, { to: buildApp({ ...base, db, files }) })).status, 500);
  assert.equal(stored.size, 0);
  const noStore = buildApp(base);
  assert.equal((await send({}, { to: noStore })).code, 'files_unavailable');
  assert.equal((await send({ link: 'https://a.test/me' }, { to: noStore, file: null })).status, 202);
});

test('L8 the same phone and email updates one row and queues the old file', async () => {
  await send({}, { file: { bytes: PDF, name: 'old.pdf' } });
  const old = [...stored.keys()][0]!;
  await send({ full_name: 'منى محمد', email: 'MONA@cv.test' }, { file: { bytes: DOCX, name: 'new.docx' } });
  const { items, total } = await list();
  assert.equal(total, 1);
  assert.deepEqual([items[0]!.full_name, items[0]!.file_name], ['منى محمد', 'new.docx']);
  assert.deepEqual((await raw.query('SELECT storage_key FROM app.storage_deletions')).rows, [{ storage_key: old }]);
});

test('L9 the admin searches, filters and pages; the totals count everything that matches', async () => {
  const people: [string, string, string, string, string, string][] = [
    ['أحمد سالم', '+201000000011', 'ahmed@cv.test', 'sales', 'القاهرة', '3-5'],
    ['سارة علي', '+201100000012', 'sara@cv.test', 'design', 'الجيزة', 'student'],
    ['عمر سالم', '+201200000013', 'omar@cv.test', 'other', 'أسوان', '6+'],
  ];
  for (const [full_name, phone, email, category, governorate, experience] of people)
    assert.equal((await send({ full_name, phone, email, category, governorate, experience })).status, 202);
  const all = people.map((p) => p[0]).sort();
  assert.deepEqual(await names(''), all);
  assert.deepEqual(await names(`?q=${encodeURIComponent('سالم')}`), ['أحمد سالم', 'عمر سالم']);
  assert.deepEqual(await names('?q=SARA'), ['سارة علي']);
  for (const [q, name] of [
    ['احمد', 'أحمد سالم'],
    ['ساره', 'سارة علي'],
    ['على', 'سارة علي'],
  ] as const)
    assert.deepEqual(await names(`?q=${encodeURIComponent(q)}`), [name], `${q} is how some people type it`);
  for (const q of ['01100000012', '+20 110 000 0012', '٠١١٠٠٠٠٠٠١٢', '00201100000012', '0000012'])
    assert.deepEqual(await names(`?q=${encodeURIComponent(q)}`), ['سارة علي'], q);
  assert.deepEqual(await names('?q=%25'), [], '% is an ordinary character');
  assert.deepEqual(await names('?category=other'), ['عمر سالم']);
  assert.deepEqual(await names(`?governorate=${encodeURIComponent('الجيزة')}`), ['سارة علي']);
  assert.deepEqual(await names(`?experience=${encodeURIComponent('6+')}`), ['عمر سالم']);
  assert.deepEqual(await names('?status=contacted'), []);
  const first = await list('?limit=2');
  assert.deepEqual([first.items.length, first.total], [2, 3]);
  assert.equal(first.items[0]!.full_name, 'عمر سالم', 'the last one sent is first');
  const second = await list(`?limit=2&cursor=${encodeURIComponent(first.next_cursor!)}`);
  assert.deepEqual([second.items.map((i) => i.full_name), second.next_cursor, second.total], [['أحمد سالم'], null, 3]);
  assert.equal((await ask('GET', '?governorate=cairo')).status, 400);
  assert.equal((await ask('GET', '?cursor=zzz')).status, 400);
});

test('L10 the admin marks, opens and deletes; opening and deleting are written down', async () => {
  await send({ full_name: 'منى / "محمد"\r\nX: 1' }, { file: { bytes: DOC, name: 'cv.doc' } });
  const id = (await list()).items[0]!.id;
  assert.equal((await ask('PATCH', `/${id}`, admin, { status: 'contacted' })).status, 204);
  assert.equal((await ask('PATCH', `/${id}`, admin, { status: 'blocked' })).status, 400);
  assert.equal((await ask('PATCH', `/${id}`, admin, { status: 'new', phone: '+201' })).status, 400);
  const marked = await list('?status=contacted');
  assert.deepEqual([marked.total, marked.new_total], [1, 0]);

  const file = await ask('POST', `/${id}/open`);
  assert.equal(file.status, 200);
  assert.equal(file.headers.get('content-type'), 'application/msword');
  assert.match(file.headers.get('content-disposition') ?? '', /^attachment; filename="cv\.doc"; filename\*=UTF-8''[A-Za-z0-9%._~!*'()-]+$/);
  assert.equal(file.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(file.headers.get('cache-control'), 'no-store');
  assert.deepEqual(new Uint8Array(await file.arrayBuffer()), DOC);

  const key = [...stored.keys()][0]!;
  assert.equal((await ask('DELETE', `/${id}`)).status, 204);
  assert.equal(await rows(), 0);
  assert.deepEqual((await raw.query('SELECT storage_key FROM app.storage_deletions')).rows, [{ storage_key: key }]);
  const log = await raw.query("SELECT action, actor_id::text FROM app.audit_log WHERE entity_type = 'cv_lead' AND entity_id = $1 ORDER BY id", [id]);
  assert.deepEqual(log.rows, [
    { action: 'cv_lead.stage', actor_id: ADMIN },
    { action: 'cv_lead.open', actor_id: ADMIN },
    { action: 'cv_lead.delete', actor_id: ADMIN },
  ]);
  for (const [method, path] of [
    ['PATCH', `/${id}`],
    ['DELETE', `/${id}`],
    ['POST', `/${id}/open`],
  ] as const)
    assert.equal((await ask(method, path, admin, method === 'PATCH' ? { status: 'new' } : undefined)).status, 404, `${method} ${path}`);
});

test('L11 a company and a candidate are refused, and a row with only a link has no file to open', async () => {
  await send({ link: 'https://a.test/me' }, { file: null });
  const id = (await list()).items[0]!.id;
  for (const who of [await staffToken(OWNER_A, A), await candidateToken()]) {
    for (const [method, path] of [
      ['GET', ''],
      ['PATCH', `/${id}`],
      ['DELETE', `/${id}`],
      ['POST', `/${id}/open`],
    ] as const)
      assert.equal((await ask(method, path, who, method === 'PATCH' ? { status: 'new' } : undefined)).status, 403, `${method} ${path}`);
  }
  assert.equal((await ask('POST', `/${id}/open`)).status, 404);
  assert.equal(await rows(), 1);
});

test('L12 stages: an interview needs its time, another stage its words, and a note stands alone', async () => {
  await send({});
  const id = (await list()).items[0]!.id;
  const patch = async (body: unknown) => (await ask('PATCH', `/${id}`, admin, body)).status;
  const now = async () =>
    (await raw.query<{ status: string; at: Date | null; stage_label: string | null; note: string | null }>(
      'SELECT status, interview_at AS at, stage_label, note FROM app.cv_leads',
    )).rows[0]!;
  for (const wrong of [{}, { status: 'interview' }, { status: 'custom' }, { status: 'custom', stage_label: ' ' }, { interview_at: 'soon' }])
    assert.equal(await patch(wrong), 400, JSON.stringify(wrong));

  const ahead = new Date(Date.now() + 5 * 86400_000).toISOString();
  assert.equal(await patch({ status: 'interview', interview_at: ahead }), 204);
  assert.equal(await patch({ note: 'هيجيب ورقه' }), 204);
  assert.deepEqual([(await now()).status, (await now()).note], ['interview', 'هيجيب ورقه']);
  // Sending the CV again does not drop an interview that is still ahead.
  await send({});
  assert.equal((await now()).status, 'interview');
  // The outcome keeps the time of the interview that was held.
  assert.equal(await patch({ status: 'suitable' }), 204);
  assert.equal((await now()).at?.toISOString(), ahead);
  assert.equal(await patch({ status: 'custom', stage_label: 'مستني ورقه' }), 204);
  const page = await list('?status=custom');
  assert.equal(page.total, 1);
  assert.deepEqual((page as unknown as { stage_labels: string[] }).stage_labels, ['مستني ورقه']);
  // Sending again otherwise brings them back as new, and the note stays.
  await send({});
  assert.deepEqual(await now(), { status: 'new', at: null, stage_label: null, note: 'هيجيب ورقه' });
  assert.equal(await patch({ note: '', done_by: 'سارة' }), 204);
  assert.equal(await patch({ status: 'contacted', done_by: 'س' }), 400);
  assert.equal((await now()).note, null);
  // Each change is signed and dated, newest first; a resend by the person is not an admin's step.
  const steps = (
    (await list()).items[0] as unknown as { history: { by: string; at: string; status: string | null }[] }
  ).history;
  assert.deepEqual(
    steps.map((s) => s.status),
    [null, 'custom', 'suitable', null, 'interview'],
  );
  // A typed name is kept for that step only; the others name the account.
  assert.deepEqual(
    steps.map((s) => s.by),
    ['سارة', 'Admin', 'Admin', 'Admin', 'Admin'],
  );
  assert.ok(steps.every((s) => !Number.isNaN(Date.parse(s.at))));
});
