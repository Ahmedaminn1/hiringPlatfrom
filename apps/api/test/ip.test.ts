import assert from 'node:assert/strict';
import test from 'node:test';
import { Hono } from 'hono';
import { pickClientIp } from '../src/runtime/node.js';
import { workersClientIp } from '../src/runtime/workers.js';
import type { AppEnv } from '../src/types.js';

test('I1 without a trusted proxy the socket address is used and X-Forwarded-For is ignored', () => {
  assert.equal(pickClientIp('203.0.113.9', '1.2.3.4', false), '203.0.113.9');
});
test('I2 behind a trusted proxy the last X-Forwarded-For entry is used, not one the client could forge', () => {
  assert.equal(pickClientIp('10.0.0.1', '6.6.6.6, 198.51.100.7', true), '198.51.100.7');
  assert.equal(pickClientIp('10.0.0.1', '198.51.100.7', true), '198.51.100.7');
});
test('I3 with a trusted proxy but no header, or no address at all, it still answers', () => {
  assert.equal(pickClientIp('10.0.0.1', undefined, true), '10.0.0.1');
  assert.equal(pickClientIp(undefined, undefined, false), 'unknown');
});

const workersIp = (url: string, headers: Record<string, string>) => {
  const app = new Hono<AppEnv>();
  app.get('/', (c) => c.text(workersClientIp(c)));
  return Promise.resolve(app.request(url, { headers })).then((r) => r.text());
};
test('I4 the web Worker names the visitor, so visitors are limited one by one', async () => {
  assert.equal(await workersIp('https://api.internal/', { 'x-visitor-ip': '198.51.100.7' }), '198.51.100.7');
  assert.equal(await workersIp('https://api.internal/', {}), 'unknown');
});
test('I5 a caller from outside cannot name another address', async () => {
  const headers = { 'x-visitor-ip': '6.6.6.6', 'cf-connecting-ip': '203.0.113.9' };
  assert.equal(await workersIp('https://api.wuzzafny.com/', headers), '203.0.113.9');
});
