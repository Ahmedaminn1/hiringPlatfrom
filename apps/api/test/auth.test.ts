import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import type { PGlite } from '@electric-sql/pglite';
import type { Router } from '../src/types.js';
import { buildApp } from '../src/app.js';
import { withSession, type Db } from '../src/db/session.js';
import { inject, testClientIp, JWT_CFG, PEPPER, makeTestDb } from './helpers.js';

let db: Db; let raw: PGlite; let app: Router;
const sent: Record<string, string> = {};     // آخر كود اتبعت لكل رقم
let n = 100;
const phone = () => `+2011000${String(++n).padStart(5, '0')}`;

before(async () => {
  ({ db, raw } = await makeTestDb());
  app = buildApp({ db, jwt: JWT_CFG, clientIp: testClientIp, otpPepper: PEPPER, sms: { async sendOtp(p, c) { sent[p] = c; } , async sendText() {} } });
});
let ipn = 0;
const freshIp = () => `10.${200 + Math.floor(++ipn / 250)}.${ipn % 250}.1`;   // IP جديد لكل طلب عشان حد الـ IP مايأثرش على باقي الاختبارات
const post = (url: string, payload: unknown, ip = freshIp()) => inject(app, { method: 'POST', url, payload: payload as object, remoteAddress: ip });
const login = async (p = phone()) => {
  assert.equal((await post('/v1/auth/otp/request', { phone_e164: p })).statusCode, 202);
  const r = await post('/v1/auth/otp/verify', { phone_e164: p, code: sent[p] });
  assert.equal(r.statusCode, 200); return { p, ...r.json() as { access_token: string; refresh_token: string; expires_in: number } };
};
const wrong = (p: string) => (sent[p] === '000000' ? '111111' : '000000');

test('B1 الدخول كامل: كود ← توكن شغال على مسار محمي، والمرشح الجديد اتسجل بموبايل موثق', async () => {
  const t = await login();
  assert.equal(t.expires_in, 900);
  const q = await inject(app, { method: 'GET', url: '/v1/me/application-quota', headers: { authorization: `Bearer ${t.access_token}` } });
  assert.equal(q.statusCode, 200); assert.equal(q.json().weekly_limit, 5);
  const c = await raw.query<{ phone_verified_at: string | null }>('SELECT phone_verified_at FROM app.candidates WHERE phone_e164 = $1', [t.p]);
  assert.ok(c.rows[0]?.phone_verified_at);
});
test('B2 رد الطلب واحد لرقم جديد ولرقم مسجل (مفيش كشف أرقام)', async () => {
  const known = (await login()).p;
  const a = await post('/v1/auth/otp/request', { phone_e164: known }), b = await post('/v1/auth/otp/request', { phone_e164: phone() });
  assert.equal(a.statusCode, 202); assert.equal(b.statusCode, 202); assert.equal(a.body, b.body);
});
test('B3 كود غلط = 401 otp_invalid، وبعده الصح يشتغل', async () => {
  const p = phone(); await post('/v1/auth/otp/request', { phone_e164: p });
  const bad = await post('/v1/auth/otp/verify', { phone_e164: p, code: wrong(p) });
  assert.equal(bad.statusCode, 401); assert.equal(bad.json().code, 'otp_invalid');
  assert.equal((await post('/v1/auth/otp/verify', { phone_e164: p, code: sent[p] })).statusCode, 200);
});
test('B4 3 غلط = قفل 429، والصح مايفتحش، وكود جديد مرفوض لحد ما القفل يخلص', async () => {
  const p = phone(); await post('/v1/auth/otp/request', { phone_e164: p });
  assert.equal((await post('/v1/auth/otp/verify', { phone_e164: p, code: wrong(p) })).statusCode, 401);
  assert.equal((await post('/v1/auth/otp/verify', { phone_e164: p, code: wrong(p) })).statusCode, 401);
  const l = await post('/v1/auth/otp/verify', { phone_e164: p, code: wrong(p) });
  assert.equal(l.statusCode, 429); assert.equal(l.json().code, 'otp_locked');
  assert.equal((await post('/v1/auth/otp/verify', { phone_e164: p, code: sent[p] })).statusCode, 429);      // الكود الصح وهو مقفول
  assert.equal((await post('/v1/auth/otp/request', { phone_e164: p })).statusCode, 429);                    // مفيش تفادي بطلب كود جديد
  await raw.query("UPDATE app.otp_challenges SET locked_until = now() - interval '1 second' WHERE phone_e164 = $1", [p]);
  assert.equal((await post('/v1/auth/otp/verify', { phone_e164: p, code: sent[p] })).statusCode, 401);     // القفل خلص بس الكود اتحرق
  await raw.query("UPDATE app.otp_challenges SET created_at = now() - interval '11 minutes' WHERE phone_e164 = $1", [p]);
  assert.equal((await post('/v1/auth/otp/request', { phone_e164: p })).statusCode, 202);
  assert.equal((await post('/v1/auth/otp/verify', { phone_e164: p, code: sent[p] })).statusCode, 200);
});
test('B5 كود منتهي = 401 otp_expired', async () => {
  const p = phone(); await post('/v1/auth/otp/request', { phone_e164: p });
  await raw.query("UPDATE app.otp_challenges SET expires_at = now() - interval '1 second' WHERE phone_e164 = $1", [p]);
  const r = await post('/v1/auth/otp/verify', { phone_e164: p, code: sent[p] });
  assert.equal(r.statusCode, 401); assert.equal(r.json().code, 'otp_expired');
});
test('B6 الكود بيتستخدم مرة واحدة، وطلب كود جديد بيبطل القديم', async () => {
  const p = phone(); await post('/v1/auth/otp/request', { phone_e164: p });
  const first = sent[p];
  await post('/v1/auth/otp/request', { phone_e164: p });
  if (first !== sent[p]) assert.equal((await post('/v1/auth/otp/verify', { phone_e164: p, code: first })).statusCode, 401);
  assert.equal((await post('/v1/auth/otp/verify', { phone_e164: p, code: sent[p] })).statusCode, 200);
  assert.equal((await post('/v1/auth/otp/verify', { phone_e164: p, code: sent[p] })).statusCode, 401);
});
test('B7 كود رقم مايفتحش رقم تاني', async () => {
  const a = phone(), b = phone();
  await post('/v1/auth/otp/request', { phone_e164: a }); await post('/v1/auth/otp/request', { phone_e164: b });
  assert.equal((await post('/v1/auth/otp/verify', { phone_e164: b, code: wrong(b) })).statusCode, 401);
  const r = await post('/v1/auth/otp/verify', { phone_e164: b, code: sent[a] === sent[b] ? wrong(b) : sent[a] });
  assert.equal(r.statusCode, 401);
});
test('B8 حد الطلبات: 3 لكل رقم كل 10 دقايق (الرابع 429)', async () => {
  const p = phone();
  for (let i = 0; i < 3; i++) assert.equal((await post('/v1/auth/otp/request', { phone_e164: p }, `10.1.${i}.1`)).statusCode, 202);
  const r = await post('/v1/auth/otp/request', { phone_e164: p }, '10.1.9.9');
  assert.equal(r.statusCode, 429); assert.equal(r.json().code, 'too_many_requests');
});
test('B9 حد الـ IP: 30 في الساعة', async () => {
  const ip = '10.77.0.1';
  for (let i = 0; i < 30; i++) assert.equal((await post('/v1/auth/otp/request', { phone_e164: phone() }, ip)).statusCode, 202);
  assert.equal((await post('/v1/auth/otp/request', { phone_e164: phone() }, ip)).statusCode, 429);
  assert.equal((await post('/v1/auth/otp/request', { phone_e164: phone() }, '10.77.0.2')).statusCode, 202);
});
test('B9b a number gets 10 codes a day, however they are spread', async () => {
  const p = phone();
  for (let i = 0; i < 10; i++) {
    assert.equal((await post('/v1/auth/otp/request', { phone_e164: p })).statusCode, 202);
    await raw.query("UPDATE app.otp_challenges SET created_at = created_at - interval '11 minutes' WHERE phone_e164 = $1", [p]);
  }
  assert.equal((await post('/v1/auth/otp/request', { phone_e164: p })).statusCode, 429);
  await raw.query("UPDATE app.otp_challenges SET created_at = created_at - interval '1 day' WHERE phone_e164 = $1", [p]);
  assert.equal((await post('/v1/auth/otp/request', { phone_e164: p })).statusCode, 202);
});
test('B9d the limit per number and its period are settings', async () => {
  const set = (k: string, v: string) => raw.query('UPDATE app.platform_settings SET value = $2::jsonb WHERE key = $1', [k, v]);
  const p = phone();
  const ask = async () => (await post('/v1/auth/otp/request', { phone_e164: p })).statusCode;
  await set('otp_requests_per_phone', '1'); await set('otp_request_window_minutes', '2');
  try {
    assert.equal(await ask(), 202); assert.equal(await ask(), 429);
    await raw.query("UPDATE app.otp_challenges SET created_at = created_at - interval '3 minutes' WHERE phone_e164 = $1", [p]);
    assert.equal(await ask(), 202);
  } finally { await set('otp_requests_per_phone', '3'); await set('otp_request_window_minutes', '10'); }
});
test('B9c a message the provider refused is said, the same for a known and an unknown number, and still counts', async () => {
  const known = (await login()).p, unknown = phone();
  const refusing = buildApp({ db, jwt: JWT_CFG, clientIp: testClientIp, otpPepper: PEPPER, sms: { async sendOtp() { throw new Error('refused'); }, async sendText() {} } });
  const ask = (p: string) => inject(refusing, { method: 'POST', url: '/v1/auth/otp/request', payload: { phone_e164: p }, remoteAddress: freshIp() });
  const a = await ask(known), b = await ask(unknown);
  assert.equal(a.statusCode, 503); assert.equal(b.statusCode, 503);
  assert.equal(a.json().code, 'otp_not_sent'); assert.equal(b.json().code, 'otp_not_sent');
  assert.equal((await ask(unknown)).statusCode, 503); assert.equal((await ask(unknown)).statusCode, 503);
  assert.equal((await ask(unknown)).statusCode, 429);
});
test('B10 التجديد بيغير التوكن، واستخدام قديم بيلغي الجلسة كلها', async () => {
  const t = await login();
  const r1 = await post('/v1/auth/refresh', { refresh_token: t.refresh_token });
  assert.equal(r1.statusCode, 200); const n1 = r1.json().refresh_token as string; assert.notEqual(n1, t.refresh_token);
  assert.equal((await post('/v1/auth/refresh', { refresh_token: t.refresh_token })).statusCode, 401);     // قديم = سرقة محتملة
  assert.equal((await post('/v1/auth/refresh', { refresh_token: n1 })).statusCode, 401);                   // الجديد اتلغى كمان
});
test('B11 الخروج بيبطل الجلسة', async () => {
  const t = await login();
  assert.equal((await post('/v1/auth/logout', { refresh_token: t.refresh_token })).statusCode, 204);
  assert.equal((await post('/v1/auth/refresh', { refresh_token: t.refresh_token })).statusCode, 401);
});
test('B12 مدخلات غلط = 400', async () => {
  assert.equal((await post('/v1/auth/otp/request', { phone_e164: '0100' })).statusCode, 400);
  assert.equal((await post('/v1/auth/otp/request', { phone_e164: phone(), purpose: 'recovery' })).statusCode, 400);
  assert.equal((await post('/v1/auth/otp/verify', { phone_e164: phone(), code: '12ab' })).statusCode, 400);
  assert.equal((await post('/v1/auth/refresh', {})).statusCode, 400);
});
test('B13 التطبيق مايقدرش يقرا الأكواد ولا التوكنات، والداتابيز مفيهاش الكود الصريح', async () => {
  const t = await login();
  for (const tbl of ['otp_challenges', 'auth_refresh_tokens']) {
    await assert.rejects(withSession(db, null, (tx) => tx.query(`SELECT * FROM app.${tbl}`)), /permission denied/);
  }
  const rows = (await raw.query<{ code_hash: string }>('SELECT code_hash FROM app.otp_challenges WHERE phone_e164 = $1', [t.p])).rows;
  assert.ok(rows.length > 0 && rows.every((r) => r.code_hash !== sent[t.p] && r.code_hash.length === 64));
  const rt = (await raw.query<{ token_hash: string }>('SELECT token_hash FROM app.auth_refresh_tokens WHERE candidate_id = (SELECT id FROM app.candidates WHERE phone_e164 = $1)', [t.p])).rows;
  assert.ok(rt.every((r) => r.token_hash !== t.refresh_token));
});
test('B14 حساب اتمسح (anonymized) مايدخلش تاني', async () => {
  const t = await login();
  await raw.query("UPDATE app.candidates SET anonymized_at = now() WHERE phone_e164 = $1", [t.p]);
  await post('/v1/auth/otp/request', { phone_e164: t.p });
  assert.equal((await post('/v1/auth/otp/verify', { phone_e164: t.p, code: sent[t.p] })).statusCode, 401);
  assert.equal((await post('/v1/auth/refresh', { refresh_token: t.refresh_token })).statusCode, 401);
});
test('B15 توكن الدخول مابيحملش غير النوع والمعرف (مفيش دور ولا company_id)', async () => {
  const t = await login();
  const payload = JSON.parse(Buffer.from(t.access_token.split('.')[1]!, 'base64url').toString());
  assert.deepEqual(Object.keys(payload).sort(), ['actor_kind', 'aud', 'candidate_id', 'exp', 'iat', 'iss', 'sub']);
  assert.equal(payload.actor_kind, 'candidate');
});
