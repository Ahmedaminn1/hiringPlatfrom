// The staff password link by email: what is in it, and that a failing provider never breaks the request.
import assert from 'node:assert/strict';
import test from 'node:test';
import type { Email } from '../src/shared/mailer.js';
import { sendSetupEmail, setupEmail } from '../src/shared/setup-email.js';
import { noopLogger } from '../src/types.js';

const link = 'https://jobs.test/staff/setup/synthetic';

test('SE1 the email carries the link and escapes names', () => {
  const m = setupEmail({ name: '<b>x</b>', company: 'A & B', link });
  assert.ok(m.text.includes(link));
  assert.ok(m.html.includes(`href="${link}"`));
  assert.ok(m.html.includes('&lt;b&gt;x&lt;/b&gt;'));
  assert.ok(!m.html.includes('<b>x</b>'));
  assert.ok(m.html.includes('A &amp; B'));
});

test('SE2 true only when the provider accepts; never throws', async () => {
  const sent: Email[] = [];
  const ok = { send: async (m: Email) => void sent.push(m) };
  assert.equal(await sendSetupEmail(ok, noopLogger, 'owner@example.test', { link }), true);
  assert.equal(sent[0]?.to, 'owner@example.test');
  const down = {
    send: async () => {
      throw new Error('mail_provider_status_500');
    },
  };
  assert.equal(await sendSetupEmail(down, noopLogger, 'owner@example.test', { link }), false);
  assert.equal(await sendSetupEmail(undefined, noopLogger, 'owner@example.test', { link }), false);
});

test('SE3 the default Resend mailer calls fetch as a plain function (Workers refuse it as a method)', async () => {
  const { ResendMailer } = await import('../src/shared/mailer.js');
  const real = globalThis.fetch;
  const seen: unknown[] = [];
  const spy = { fetch: real };
  spy.fetch = function (this: unknown) {
    seen.push(this);
    return Promise.resolve(new Response('{}', { status: 200 }));
  } as typeof fetch;
  globalThis.fetch = function (this: unknown, ...args: Parameters<typeof fetch>) {
    return spy.fetch.apply(this, args);
  } as typeof fetch;
  try {
    await new ResendMailer({ apiKey: 'k'.repeat(20), from: 'A <a@example.test>' }).send({
      to: 'o@example.test',
      subject: 's',
      html: 'h',
      text: 't',
    });
  } finally {
    globalThis.fetch = real;
  }
  assert.equal(seen.length, 1);
  assert.ok(seen[0] === undefined || seen[0] === globalThis, 'fetch must not be called with the mailer as this');
});

test("SE4 a refusal names Resend's error without any address", async () => {
  const { MailProviderError, ResendMailer } = await import('../src/shared/mailer.js');
  const mailer = new ResendMailer(
    { apiKey: 'k'.repeat(20), from: 'A <a@example.test>' },
    (async () =>
      new Response(JSON.stringify({ name: 'validation_error', message: 'Invalid to field: p@x.test' }), { status: 400 })) as never,
  );
  await assert.rejects(
    mailer.send({ to: 'p@x.test', subject: 's', html: 'h', text: 't' }),
    (e) => e instanceof MailProviderError && e.message.startsWith('mail_provider_status_400 validation_error') && !e.message.includes('@'),
  );
});
