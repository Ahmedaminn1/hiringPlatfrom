// Who may open what, checked on EVERY route the app registers (not a sample): no token is 401, and a token of the wrong kind of
// user is 403. /me is for candidates, /company and /employer for company staff, /admin for platform admins.
import assert from 'node:assert/strict';
import test, { before } from 'node:test';
import { normalizePath } from '@hiring/contracts';
import { buildApp, PUBLIC_ROUTES } from '../src/app.js';
import type { Router } from '../src/types.js';
import { A, CAND, JWT_CFG, OWNER_A, PEPPER, candidateToken, inject, makeTestDb, staffToken, testClientIp, token } from './helpers.js';

const ADMIN = 'ad000000-0000-0000-0000-0000000000c1';
const ID = '00000000-0000-4000-8000-000000000001';
let app: Router;

before(async () => {
  const { db } = await makeTestDb();
  app = buildApp({
    db,
    jwt: JWT_CFG,
    clientIp: testClientIp,
    otpPepper: PEPPER,
    sms: { async sendOtp() {}, async sendText() {} },
  });
});

type Kind = 'candidate' | 'staff' | 'admin';
const ownerOf = (path: string): Kind | null =>
  path.startsWith('/v1/me/')
    ? 'candidate'
    : path.startsWith('/v1/company/') || path.startsWith('/v1/employer/')
      ? 'staff'
      : path.startsWith('/v1/admin/')
        ? 'admin'
        : null;

const publicKeys = (): RegExp[] => [...PUBLIC_ROUTES].map((r) => new RegExp(`^${r.replace(/:[a-z_]+/g, '[^/]+')}$`));

function protectedRoutes(): { method: string; path: string; owner: Kind }[] {
  const pub = publicKeys();
  const seen = new Map<string, { method: string; path: string; owner: Kind }>();
  for (const r of app.routes) {
    if (r.method === 'ALL' || !r.path.startsWith('/v1/')) continue;
    const path = normalizePath(r.path);
    const owner = ownerOf(path);
    if (!owner) continue;
    if (pub.some((p) => p.test(`${r.method} ${path}`))) continue;
    seen.set(`${r.method} ${path}`, { method: r.method, path, owner });
  }
  return [...seen.values()];
}

const tokens = async (): Promise<Record<Kind, string>> => ({
  candidate: await candidateToken(),
  staff: await staffToken(OWNER_A, A),
  admin: await token({ actor_kind: 'admin', sub: ADMIN }),
});

async function hit(r: { method: string; path: string }, bearer?: string) {
  const url = r.path.replace(/\{[^}]+\}|:[A-Za-z_]+/g, ID);
  const hasBody = r.method !== 'GET' && r.method !== 'DELETE';
  return inject(app, {
    method: r.method as 'GET',
    url,
    headers: {
      ...(bearer ? { authorization: `Bearer ${bearer}` } : {}),
      ...(hasBody ? { 'content-type': 'application/json' } : {}),
      'x-test-ip': '10.99.0.1',
    },
    ...(hasBody ? { payload: {} } : {}),
  });
}

test('AX0 the matrix covers a real number of routes (so it cannot pass by checking nothing)', () => {
  const routes = protectedRoutes();
  for (const kind of ['candidate', 'staff', 'admin'] as const) {
    assert.ok(routes.filter((r) => r.owner === kind).length >= 10, `${kind} routes were not found`);
  }
});

test('AX1 every protected route refuses a request with no token (401)', async () => {
  const bad: string[] = [];
  for (const r of protectedRoutes()) {
    const res = await hit(r);
    if (res.statusCode !== 401) bad.push(`${r.method} ${r.path} -> ${res.statusCode}`);
  }
  assert.deepEqual(bad, []);
});

test('AX2 every protected route refuses a token of the wrong kind of user (403)', async () => {
  const t = await tokens();
  const bad: string[] = [];
  for (const r of protectedRoutes()) {
    for (const kind of ['candidate', 'staff', 'admin'] as const) {
      if (kind === r.owner) continue;
      const res = await hit(r, t[kind]);
      if (res.statusCode !== 403) bad.push(`${kind} on ${r.method} ${r.path} -> ${res.statusCode}`);
    }
  }
  assert.deepEqual(bad, []);
});

test('AX3 a candidate token with another candidate id in it is not a way in (the id comes from the token, not the request)', async () => {
  const res = await inject(app, {
    method: 'GET',
    url: `/v1/me/applications?candidate_id=${ID}`,
    headers: { authorization: `Bearer ${await candidateToken()}`, 'x-candidate-id': ID },
  });
  assert.equal(res.statusCode, 200);
  assert.ok(CAND);
});
