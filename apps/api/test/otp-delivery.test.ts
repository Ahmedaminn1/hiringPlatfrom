// What Meta reports about a code after accepting it: kept with the request, only when Meta signed the report.
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import test, { before, beforeEach } from 'node:test';
import type { PGlite } from '@electric-sql/pglite';
import { buildApp, type AppOptions } from '../src/app.js';
import type { SmsSender } from '../src/auth/otp.js';
import type { Db } from '../src/db/session.js';
import type { Router } from '../src/types.js';
import { inject, JWT_CFG, makeTestDb, PEPPER, testClientIp } from './helpers.js';

const HOOK = { appSecret: 'app-secret-for-tests', verifyToken: 'verify-token-for-tests' };
let db: Db;
let raw: PGlite;
let app: Router;
let n = 0;
let whatsapp: { phone: string; code: string; id: string }[] = [];

const viaWhatsapp: SmsSender = {
  async sendOtp(phone, code) {
    const id = `wamid.${++n}`;
    whatsapp.push({ phone, code, id });
    return id;
  },
  async sendText() {},
};
const build = (more: Partial<AppOptions> = {}) =>
  buildApp({
    db,
    jwt: JWT_CFG,
    clientIp: testClientIp,
    otpPepper: PEPPER,
    sms: viaWhatsapp,
    whatsappWebhook: HOOK,
    ...more,
  });

before(async () => {
  ({ db, raw } = await makeTestDb());
  app = build();
});
beforeEach(() => {
  whatsapp = [];
});

let ip = 0;
const phone = () => `+2010660${String(++n).padStart(5, '0')}`;
const ask = (p: string) =>
  inject(app, { method: 'POST', url: '/v1/auth/otp/request', payload: { phone_e164: p }, remoteAddress: `10.90.0.${++ip}` });
const stored = async (p: string) =>
  (
    await raw.query<{ delivery: string | null; delivery_error: number | null }>(
      'SELECT delivery, delivery_error FROM app.otp_challenges WHERE phone_e164 = $1',
      [p],
    )
  ).rows[0];
const sign = (body: string, secret = HOOK.appSecret) => `sha256=${createHmac('sha256', secret).update(body).digest('hex')}`;
const report = (id: string, status: string, code?: number) => {
  const body = JSON.stringify({
    object: 'whatsapp_business_account',
    entry: [{ id: '1', changes: [{ field: 'messages', value: { statuses: [{ id, status, ...(code ? { errors: [{ code }] } : {}) }] } }] }],
  });
  return inject(app, {
    method: 'POST',
    url: '/v1/webhooks/whatsapp',
    rawBody: body,
    headers: { 'content-type': 'application/json', 'x-hub-signature-256': sign(body) },
  });
};

test('D1 the reason a code did not arrive is kept, and a repeated report changes nothing', async () => {
  const p = phone();
  assert.equal((await ask(p)).statusCode, 202);
  const { id } = whatsapp[0]!;
  assert.deepEqual(await stored(p), { delivery: null, delivery_error: null });
  await report(id, 'sent');
  assert.equal((await report(id, 'failed', 131026)).statusCode, 200);
  await report(id, 'failed', 131026);
  await report(id, 'delivered'); // a failure is final
  assert.deepEqual(await stored(p), { delivery: 'failed', delivery_error: 131026 });
});
test('D2 reports out of order never move a status back, and the code still works', async () => {
  const p = phone();
  await ask(p);
  const { id, code } = whatsapp[0]!;
  await report(id, 'read');
  await report(id, 'sent');
  await report(id, 'failed', 131026);
  assert.deepEqual(await stored(p), { delivery: 'read', delivery_error: null });
  assert.equal((await inject(app, { method: 'POST', url: '/v1/auth/otp/verify', payload: { phone_e164: p, code } })).statusCode, 200);
});
test('D3 the webhook takes only what Meta signed', async () => {
  const body = '{"entry":[]}';
  const post = (headers: Record<string, string>, to = app) =>
    inject(to, { method: 'POST', url: '/v1/webhooks/whatsapp', rawBody: body, headers: { 'content-type': 'application/json', ...headers } });
  assert.equal((await post({})).statusCode, 403);
  assert.equal((await post({ 'x-hub-signature-256': sign(body, 'another-secret') })).statusCode, 403);
  assert.equal((await post({ 'x-hub-signature-256': sign(body) })).statusCode, 200);
  assert.equal((await post({ 'x-hub-signature-256': sign(body) }, build({ whatsappWebhook: undefined }))).statusCode, 404);
});
test('D4 registering the address: the challenge comes back only for the right word', async () => {
  const get = (token: string) => inject(app, { method: 'GET', url: `/v1/webhooks/whatsapp?hub.mode=subscribe&hub.challenge=4711&hub.verify_token=${token}` });
  const ok = await get(HOOK.verifyToken);
  assert.equal(ok.statusCode, 200);
  assert.equal(ok.body, '4711');
  assert.equal((await get('guess')).statusCode, 403);
});
test('D5 a message of another system on the same Meta app is accepted and ignored', async () => {
  assert.equal((await report('wamid.someone-else', 'failed', 131026)).statusCode, 200);
});
