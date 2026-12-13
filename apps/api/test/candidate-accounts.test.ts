// A candidate's own account (migration 033): the phone is proven with a code once, then the candidate makes an account and
// signs in with email or phone plus a password. Lockout, no account enumeration, one account per email.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import type { Router } from '../src/types.js';
import { buildApp } from '../src/app.js';
import { inject, JWT_CFG, makeTestDb, PEPPER, testClientIp } from './helpers.js';

let app: Router;
const sent: Record<string, string> = {};
const PHONE = '+201055500001';
const PHONE2 = '+201055500002';
const PW = 'correct horse 42';

before(async () => {
  const { db } = await makeTestDb();
  app = buildApp({
    db,
    jwt: JWT_CFG,
    clientIp: testClientIp,
    otpPepper: PEPPER,
    sms: {
      async sendOtp(p, c) {
        sent[p] = c;
      },
      async sendText() {},
    },
  });
});

let ip = 0;
const post = (url: string, payload: unknown, token?: string) =>
  inject(app, {
    method: 'POST',
    url,
    payload,
    headers: { 'x-test-ip': `10.60.0.${++ip}`, ...(token ? { authorization: `Bearer ${token}` } : {}) },
  });
const send = (method: string, url: string, token: string, payload?: unknown) =>
  inject(app, { method, url, payload, headers: { authorization: `Bearer ${token}`, 'x-test-ip': `10.61.0.${++ip}` } });

async function otpSession(phone: string): Promise<string> {
  assert.equal((await post('/v1/auth/otp/request', { phone_e164: phone })).statusCode, 202);
  const r = await post('/v1/auth/otp/verify', { phone_e164: phone, code: sent[phone] });
  assert.equal(r.statusCode, 200);
  return r.json().access_token;
}

test('CA1 after the code the candidate has no account yet; making one shows it, and the password is never in an answer', async () => {
  const t = await otpSession(PHONE);
  assert.equal((await send('GET', '/v1/me/account', t)).json().has_account, false);
  const r = await send('PUT', '/v1/me/account', t, { full_name: 'منى أحمد', email: 'Mona@Example.test', password: PW });
  assert.equal(r.statusCode, 200);
  assert.deepEqual(r.json(), { has_account: true, full_name: 'منى أحمد', email: 'mona@example.test', phone_e164: PHONE });
  assert.ok(!r.body.includes(PW));
  assert.ok(!(await send('GET', '/v1/me/profile', t)).body.includes('password'));
});

test('CA2 she signs in with her email, or with her phone, and the password', async () => {
  for (const identifier of ['mona@example.test', 'MONA@example.test', PHONE]) {
    const r = await post('/v1/auth/candidate/login', { identifier, password: PW });
    assert.equal(r.statusCode, 200, identifier);
    assert.ok(r.json().access_token && r.json().refresh_token);
    const me = await send('GET', '/v1/me/account', r.json().access_token);
    assert.equal(me.json().has_account, true);
  }
});

test('CA3 wrong password, unknown email and unknown phone get the same answer (no account enumeration)', async () => {
  const bad = await post('/v1/auth/candidate/login', { identifier: 'mona@example.test', password: 'wrong-wrong-1' });
  const unknownMail = await post('/v1/auth/candidate/login', { identifier: 'nobody@example.test', password: 'wrong-wrong-1' });
  const unknownPhone = await post('/v1/auth/candidate/login', { identifier: '+201099999999', password: 'wrong-wrong-1' });
  for (const r of [bad, unknownMail, unknownPhone]) {
    assert.equal(r.statusCode, 401);
    assert.equal(r.json().code, 'invalid_credentials');
  }
  assert.equal(bad.json().message_ar, unknownMail.json().message_ar);
});

test('CA4 five wrong passwords lock the account; even the right one is refused until the lock ends', async () => {
  const t = await otpSession(PHONE2);
  await send('PUT', '/v1/me/account', t, { full_name: 'سارة علي', email: 'sara@example.test', password: PW });
  for (let i = 0; i < 5; i++) {
    assert.equal((await post('/v1/auth/candidate/login', { identifier: 'sara@example.test', password: 'nope-nope-1' })).statusCode, 401);
  }
  const locked = await post('/v1/auth/candidate/login', { identifier: 'sara@example.test', password: PW });
  assert.equal(locked.statusCode, 401);
  assert.equal(locked.json().code, 'invalid_credentials');
});

test('CA5 one account per email: a second candidate cannot take it (409)', async () => {
  const t = await otpSession('+201055500003');
  const r = await send('PUT', '/v1/me/account', t, { full_name: 'ثالث', email: 'mona@example.test', password: PW });
  assert.equal(r.statusCode, 409);
  assert.equal(r.json().code, 'email_taken');
});

test('CA6 a forgotten password is replaced after a new code; the old one stops working, the new one works', async () => {
  const t = await otpSession(PHONE);
  const r = await send('PUT', '/v1/me/account', t, { full_name: 'منى أحمد', email: 'mona@example.test', password: 'brand new pass 7' });
  assert.equal(r.statusCode, 200);
  assert.equal((await post('/v1/auth/candidate/login', { identifier: PHONE, password: PW })).statusCode, 401);
  assert.equal((await post('/v1/auth/candidate/login', { identifier: PHONE, password: 'brand new pass 7' })).statusCode, 200);
});

test('CA7 a short password, a bad email and extra fields are refused (400)', async () => {
  const t = await otpSession('+201055500004');
  for (const body of [
    { full_name: 'اسم', email: 'a@b.test', password: 'short' },
    { full_name: 'اسم', email: 'not-an-email', password: PW },
    { full_name: 'اسم', email: 'a@b.test', password: PW, is_admin: true },
  ]) {
    assert.equal((await send('PUT', '/v1/me/account', t, body)).statusCode, 400);
  }
  assert.equal((await post('/v1/auth/candidate/login', { identifier: 'not valid', password: PW })).statusCode, 400);
});
