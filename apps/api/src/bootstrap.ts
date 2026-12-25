import type { AppOptions } from './app.js';
import { createSmsSender } from './auth/sms.js';
import { parseTotpKey } from './auth/totp.js';
import type { Env } from './config/env.js';
import { createMailer } from './shared/mailer.js';
import { turnstile } from './shared/turnstile.js';

/**
 * The app's options from a validated environment. Node (main.ts) and Workers (worker.ts) differ only in how they reach the
 * database, how they read the caller's IP, and their logger.
 */
export function appOptionsFromEnv(env: Env, runtime: Pick<AppOptions, 'db' | 'clientIp' | 'log' | 'files'>): AppOptions {
  return {
    ...runtime,
    jwt: { keys: { [env.JWT_KID]: env.JWT_SECRET }, activeKid: env.JWT_KID, issuer: env.JWT_ISSUER, audience: env.JWT_AUDIENCE },
    otpPepper: env.OTP_PEPPER,
    alertsSecret: env.JWT_SECRET,
    // loadEnv refuses the console sender outside APP_ENV=local and needs a real provider in production
    sms: createSmsSender(env),
    whatsappWebhook:
      env.WHATSAPP_APP_SECRET && env.WHATSAPP_VERIFY_TOKEN
        ? { appSecret: env.WHATSAPP_APP_SECRET, verifyToken: env.WHATSAPP_VERIFY_TOKEN }
        : undefined,
    totpKey: env.TOTP_ENC_KEY ? parseTotpKey(env.TOTP_ENC_KEY) : undefined,
    expectedEnv: env.APP_ENV,
    // Only a real provider: the screens say "we emailed it" when the mailer accepts.
    mailer: env.EMAIL_PROVIDER === 'resend' ? createMailer(env) : undefined,
    botCheck: env.TURNSTILE_SECRET ? turnstile(env.TURNSTILE_SECRET) : undefined,
    // Local default: the web app's dev server. Production must set it (config/env.ts).
    webBaseUrl: env.WEB_BASE_URL ?? 'http://localhost:3001',
  };
}
