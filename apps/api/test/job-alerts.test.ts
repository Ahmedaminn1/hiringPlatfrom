import assert from 'node:assert/strict';
import test from 'node:test';
import { A, makeTestDb, OWNER_A } from './helpers.js';
import { digestEmail, sendJobAlerts, unsubscribeSignature, unsubscribeSignatureValid } from '../src/jobs/job-alerts.js';
import { MailProviderError, ResendMailer, type Email, type Mailer } from '../src/shared/mailer.js';

const SECRET = 'x'.repeat(40);
const ID = '11111111-1111-4111-8111-111111111111';
const log = { info() {}, warn() {}, error() {}, debug() {} } as never;

test('J1 the unsubscribe signature is valid only for its own candidate and secret', async () => {
  const sig = await unsubscribeSignature(SECRET, ID);
  assert.match(sig, /^[0-9a-f]{64}$/);
  assert.equal(await unsubscribeSignatureValid(SECRET, ID, sig), true);
  assert.equal(await unsubscribeSignatureValid(SECRET, '22222222-2222-4222-8222-222222222222', sig), false);
  assert.equal(await unsubscribeSignatureValid('y'.repeat(40), ID, sig), false);
  assert.equal(await unsubscribeSignatureValid(SECRET, ID, 'abc'), false);
});

test('J2 the digest escapes job texts and carries the unsubscribe link in both languages', () => {
  const m = digestEmail([{ title: '<b>Sales</b>', company: 'A&B', city: 'القاهرة', slug: 'j-1' }], 'https://web.test', 'https://web.test/alerts/unsubscribe?c=1&s=2');
  assert.ok(!m.html.includes('<b>Sales</b>'));
  assert.ok(m.html.includes('&lt;b&gt;Sales&lt;/b&gt;') && m.html.includes('A&amp;B'));
  assert.ok(m.text.includes('https://web.test/jobs/j-1') && m.text.includes('Unsubscribe:') && m.text.includes('لإلغاء التنبيهات'));
});

test('J3 Resend gets one call with the one-click unsubscribe headers, and a failure names only the status', async () => {
  let seen: { url: string; body: Record<string, unknown>; auth: string | null } | undefined;
  const ok = new ResendMailer({ apiKey: 'k'.repeat(20), from: 'Wuzzafny <a@b.test>' }, (async (url: string, init: RequestInit) => {
    seen = { url, body: JSON.parse(String(init.body)), auth: new Headers(init.headers).get('authorization') };
    return new Response('{}', { status: 200 });
  }) as never);
  await ok.send({ to: 'p@x.test', subject: 's', html: 'h', text: 't', unsubscribeUrl: 'https://u.test' });
  assert.equal(seen!.url, 'https://api.resend.com/emails');
  assert.equal(seen!.auth, `Bearer ${'k'.repeat(20)}`);
  assert.deepEqual(seen!.body.headers, { 'List-Unsubscribe': '<https://u.test>', 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' });
  const bad = new ResendMailer({ apiKey: 'k'.repeat(20), from: 'a@b.test' }, (async () => new Response('p@x.test is bad', { status: 422 })) as never);
  await assert.rejects(bad.send({ to: 'p@x.test', subject: 's', html: 'h', text: 't' }), (e) => e instanceof MailProviderError && e.message === 'mail_provider_status_422' && !e.message.includes('@'));
});

test('J4 a candidate is marked done only after their email was accepted', async () => {
  const A = { candidate_id: 'a', email: 'a@x.test', jobs: [{ title: 't', company: null, city: 'c', slug: 's' }] };
  const B = { ...A, candidate_id: 'b', email: 'b@x.test' };
  const marked: string[][] = [];
  const db = {
    transaction: async (fn: (tx: { query: (sql: string, p?: unknown[]) => Promise<{ rows: unknown[] }> }) => unknown) =>
      fn({
        query: async (sql: string, p?: unknown[]) => {
          if (sql.includes('job_alert_pending')) return { rows: [A, B] };
          marked.push(p![0] as string[]);
          return { rows: [] };
        },
      }),
  } as never;
  const sent: Email[] = [];
  const mailer: Mailer = {
    async send(m) {
      if (m.to === 'a@x.test') throw new MailProviderError('mail_provider_status_500');
      sent.push(m);
    },
  };
  const r = await sendJobAlerts(db, mailer, log, { webBaseUrl: 'https://web.test', secret: SECRET });
  assert.deepEqual(r, { sent: 1, failed: 1 });
  assert.deepEqual(marked, [['b']]);
  assert.ok(sent[0]!.unsubscribeUrl!.startsWith('https://web.test/alerts/unsubscribe?c=b&s='));
});

test('J5 a chosen field decides which new jobs are emailed (migration 073)', async () => {
  const { raw } = await makeTestDb();
  const cand = 'c0000000-0000-0000-0000-000000000010';
  await raw.exec(`
    INSERT INTO app.consent_texts(purpose,version,body_ar,published_at) VALUES ('job_alerts','t9','نص', now() - interval '1 day');
    UPDATE app.candidates SET email = 'c@x.test', city = NULL WHERE id = '${cand}';
    INSERT INTO app.consents(candidate_id,purpose,text_version,granted_at) VALUES ('${cand}','job_alerts','t9', now() - interval '1 hour');
    INSERT INTO app.job_alert_prefs(candidate_id,categories) VALUES ('${cand}','{design}');
    INSERT INTO app.jobs(company_id,slug,category,title,description,city,employment_type,workplace,work_days,weekly_hours,salary_min,salary_max,salary_basis,status,published_at,created_by) VALUES
      ('${A}','al-design','design','Designer','...','Cairo','full_time','onsite','{0}',40,8000,9000,'net','published',now(),'${OWNER_A}'),
      ('${A}','al-sales','sales','Seller','...','Cairo','full_time','onsite','{0}',40,8000,9000,'net','published',now(),'${OWNER_A}');
    UPDATE app.companies SET status = 'active' WHERE id = '${A}';`);
  const pending = await raw.query<{ jobs: Array<{ slug: string }> }>('SELECT jobs FROM app.job_alert_pending(10)');
  assert.deepEqual(
    pending.rows.map((r) => r.jobs.map((j) => j.slug)),
    [['al-design']],
  );
});
