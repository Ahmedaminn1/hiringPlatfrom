import type { AuthConfig, SmsSender } from '../../auth/otp.js';
import { fail } from '../../http/errors/index.js';
import { readBody, type ModuleDeps } from '../../http/route-kit.js';
import type { Router } from '../../types.js';
import { AuthService } from './auth.service.js';
import { CandidateLoginBody, OtpRequestBody, OtpVerifyBody, PasswordSetupBody, RefreshBody, StaffLoginBody } from './schemas.js';
import { deliveryReports, signatureMatches, tokenMatches, type WhatsAppWebhookConfig } from './whatsapp-webhook.js';

export interface AuthDeps extends ModuleDeps {
  auth: AuthConfig;
  sms: SmsSender;
  whatsappWebhook?: WhatsAppWebhookConfig;
}

/** /v1/auth/*: every route here is public (listed in PUBLIC_ROUTES). */
export function registerAuthRoutes(app: Router, deps: AuthDeps): void {
  const service = new AuthService(deps.db, deps.auth, deps.sms, deps.log);

  app.post('/auth/otp/request', async (c) => {
    const body = await readBody(c, OtpRequestBody);
    await service.requestOtp(body.phone_e164, body.purpose, deps.clientIp(c));
    return c.json({ ok: true }, 202);
  });

  // Meta checks the address once, when it is registered.
  app.get('/webhooks/whatsapp', (c) => {
    if (!deps.whatsappWebhook) throw fail('not_found');
    if (c.req.query('hub.mode') !== 'subscribe' || !tokenMatches(deps.whatsappWebhook, c.req.query('hub.verify_token')))
      throw fail('forbidden');
    return c.text(c.req.query('hub.challenge') ?? '');
  });

  app.post('/webhooks/whatsapp', async (c) => {
    if (!deps.whatsappWebhook) throw fail('not_found');
    const raw = await c.req.text();
    if (!signatureMatches(deps.whatsappWebhook, raw, c.req.header('x-hub-signature-256'))) throw fail('forbidden');
    let body: unknown;
    try {
      body = JSON.parse(raw);
    } catch {
      throw fail('bad_request');
    }
    for (const report of deliveryReports(body)) await service.deliveryReport(report);
    return c.json({ ok: true });
  });

  app.post('/auth/otp/verify', async (c) => {
    const body = await readBody(c, OtpVerifyBody);
    return c.json(await service.verifyOtp(body.phone_e164, body.code));
  });

  app.post('/auth/candidate/login', async (c) => c.json(await service.candidateLogin(await readBody(c, CandidateLoginBody))));

  app.post('/auth/staff/login', async (c) => c.json(await service.staffLogin(await readBody(c, StaffLoginBody))));

  app.post('/auth/staff/password-setup', async (c) => {
    await service.setStaffPassword(await readBody(c, PasswordSetupBody));
    return c.body(null, 204);
  });

  app.post('/auth/admin/password-setup', async (c) => {
    await service.setAdminPassword(await readBody(c, PasswordSetupBody));
    return c.body(null, 204);
  });

  app.post('/auth/refresh', async (c) => c.json(await service.refresh((await readBody(c, RefreshBody)).refresh_token)));

  app.post('/auth/logout', async (c) => {
    await service.logout((await readBody(c, RefreshBody)).refresh_token);
    return c.body(null, 204);
  });
}
