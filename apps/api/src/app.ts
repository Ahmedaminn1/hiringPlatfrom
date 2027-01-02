import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { verifyToken, type JwtConfig } from './auth/jwt.js';
import { hashFor, type SmsSender } from './auth/otp.js';
import type { WhatsAppWebhookConfig } from './modules/index.js';
import { withSession, type Db } from './db/session.js';
import { fail, forbidden, problemFor, sendError, unauthorized } from './http/errors/index.js';
import { serializeError } from './logging.js';
import { MAX_DOCUMENT_BYTES, registerAuthRoutes, registerHealthRoutes, registerModuleRoutes } from './modules/index.js';
import type { Mailer } from './shared/mailer.js';
import { adminMay, listedNeed } from './shared/admin-permissions.js';
import type { FileStore } from './shared/file-store.js';
import type { BotCheck } from './shared/turnstile.js';
import { noopLogger, type AppEnv, type Ctx, type Logger } from './types.js';

export interface AppOptions {
  db: Db;
  jwt: JwtConfig;
  otpPepper: string;
  sms: SmsSender;
  /** Without it the webhook answers 404. */
  whatsappWebhook?: WhatsAppWebhookConfig;
  /** The caller's IP for rate limits. Each runtime supplies its own (socket, proxy header, CF-Connecting-IP). */
  clientIp: (c: Ctx) => string;
  accessTtlSeconds?: number;
  /** TOTP_ENC_KEY decoded (32 bytes). Without it admin login always fails. */
  totpKey?: Uint8Array<ArrayBuffer>;
  log?: Logger;
  /**
   * The environment this API is configured for (APP_ENV). When set, /health/ready also requires the database's
   * environment marker to name the same environment, so an API can never report ready against another environment's data.
   */
  expectedEnv?: string;
  /** The web app's origin, for the links sent by SMS (WEB_BASE_URL). */
  webBaseUrl?: string;
  /** Key for the signed unsubscribe links (the JWT secret). */
  alertsSecret?: string;
  /** Where uploaded files go (R2 on Workers). Without it uploads answer files_unavailable. */
  files?: FileStore;
  /** Sends staff password links. Without it the link is only answered to whoever asked for it. */
  mailer?: Mailer;
  /** Turnstile on the CV page. Without it that form is held back by its limits only. */
  botCheck?: BotCheck;
}

/**
 * The only /v1 routes that work without a token. Everything else under /v1 requires a valid access token
 * (default deny), and a test walks the real route table to prove it.
 */
export const PUBLIC_ROUTES: ReadonlySet<string> = new Set([
  'GET /v1/plans',
  'GET /v1/public/jobs',
  'POST /v1/public/job-alerts/unsubscribe',
  'POST /v1/auth/otp/request',
  'POST /v1/auth/otp/verify',
  // Meta calls these: the signature of the body is the credential
  'GET /v1/webhooks/whatsapp',
  'POST /v1/webhooks/whatsapp',
  'POST /v1/auth/candidate/login',
  'POST /v1/auth/staff/login',
  'POST /v1/auth/staff/password-setup',
  'POST /v1/auth/admin/password-setup',
  // Batch 9: the public job page, the sectors, and the company contact form
  'GET /v1/public/categories',
  'GET /v1/public/internship-programs',
  'GET /v1/public/internships',
  'GET /v1/public/internships/:id',
  'GET /v1/public/jobs/:slug',
  'GET /v1/public/jobs/:id/logo',
  'GET /v1/public/jobs/:id/cover',
  'GET /v1/public/jobs/:id/company',
  'POST /v1/public/company-leads',
  'POST /v1/public/cv-leads',
  'POST /v1/auth/refresh',
  'POST /v1/auth/logout',
  // SMS links: the random token in the path is the only credential (docs/phase-3/BATCH-4-INTERVIEWS.md)
  'GET /v1/links/interviews/:token',
  'POST /v1/links/interviews/:token/actions',
  'GET /v1/links/absences/:token',
  'POST /v1/links/absences/:token/response',
  // The offer link: the token is the only credential (migration 002)
  'GET /v1/links/offers/:token',
  'POST /v1/links/offers/:token/respond',
]);

/** Public routes with a path parameter, as patterns: a parameter is one path segment. */
const PUBLIC_PATTERNS: readonly RegExp[] = [...PUBLIC_ROUTES]
  .filter((r) => r.includes('/:'))
  .map((r) => new RegExp(`^${r.replace(/:[a-z_]+/g, '[^/]+')}$`));
const isPublic = (key: string): boolean => PUBLIC_ROUTES.has(key) || PUBLIC_PATTERNS.some((p) => p.test(key));

/** The kind of user an area of the API belongs to; null for paths no kind owns (they are public or shared). */
function areaOwner(path: string): 'candidate' | 'staff' | 'admin' | null {
  if (path.startsWith('/v1/me/')) return 'candidate';
  if (path.startsWith('/v1/company/') || path.startsWith('/v1/employer/')) return 'staff';
  if (path.startsWith('/v1/admin/')) return 'admin';
  return null;
}

const MAX_BODY_BYTES = 1024 * 1024;
/** Routes that take a file: the file, plus room for the multipart wrapping. */
const UPLOAD_PATHS: ReadonlySet<string> = new Set([
  '/v1/employer/verification/documents',
  '/v1/me/cv',
  '/v1/employer/company/cover',
  '/v1/public/cv-leads',
]);

export function buildApp(opts: AppOptions): Hono<AppEnv> {
  const app = new Hono<AppEnv>();
  const log = opts.log ?? noopLogger;

  // First, so that every response (including a refused or oversized request) gets an id and one log line.
  // The line carries the route pattern, never the raw path, query string, headers or body.
  app.use('*', async (c, next) => {
    const started = Date.now();
    const requestId = crypto.randomUUID();
    c.set('requestId', requestId);
    await next();
    c.res.headers.set('x-request-id', requestId);
    const status = c.res.status;
    if (c.req.path === '/health/live' && status < 400) return; // probes would drown everything else
    log[status >= 500 ? 'error' : 'info']('request', {
      request_id: requestId,
      cf_ray: c.req.header('cf-ray')?.slice(0, 40),
      method: c.req.method,
      route: status === 404 ? '(unmatched)' : c.req.routePath,
      status,
      duration_ms: Date.now() - started,
      actor_kind: c.get('claims')?.actor_kind,
    });
  });

  const onError = (c: Ctx) => problemFor(c, 'payload_too_large');
  const jsonLimit = bodyLimit({ maxSize: MAX_BODY_BYTES, onError });
  const uploadLimit = bodyLimit({ maxSize: MAX_DOCUMENT_BYTES + 64 * 1024, onError });
  const isUpload = (path: string) => UPLOAD_PATHS.has(path) || /^\/v1\/me\/onboarding\/[^/]+\/upload$/.test(path);
  app.use('*', (c, next) => (isUpload(c.req.path) ? uploadLimit(c, next) : jsonLimit(c, next)));

  // Registered before any /v1 route so that it runs first.
  app.use('/v1/*', async (c, next) => {
    c.set('claims', null);
    if (isPublic(`${c.req.method} ${c.req.path}`)) return next();
    const h = c.req.header('authorization');
    if (!h?.startsWith('Bearer ')) throw unauthorized();
    try {
      c.set('claims', await verifyToken(h.slice(7), opts.jwt));
    } catch (e) {
      log.warn('token_rejected', { request_id: c.get('requestId'), reason: e instanceof Error ? e.name : 'unknown' });
      throw unauthorized();
    }
    // Each area belongs to one kind of user, decided here before any handler runs: /me is for candidates, /company and /employer
    // for company staff, /admin for platform admins. A new route under these prefixes is protected without anyone remembering to.
    const owner = areaOwner(c.req.path);
    if (owner && c.get('claims')?.actor_kind !== owner) throw forbidden();
    // Among admins, each account opens only what the owner gave it. Read on every request, so a change applies at once.
    if (owner === 'admin') {
      const who = await withSession(opts.db, c.get('claims'), async (tx) => {
        const sql = 'SELECT role::text AS role, permissions FROM app.admin_users WHERE id = app.current_user_id()';
        return (await tx.query<{ role: string; permissions: string[] }>(sql)).rows[0];
      });
      if (!who) throw forbidden();
      if (!adminMay(who, c.req.method, c.req.path)) {
        const need = listedNeed(c.req.method, c.req.path);
        throw need === undefined || need === 'owner' ? fail('senior_admin_required') : forbidden();
      }
    }
    return next();
  });

  app.onError((err, c) => {
    const res = sendError(c, err);
    if (res.status >= 500) {
      log.error('unhandled_error', {
        request_id: c.get('requestId'),
        method: c.req.method,
        route: c.req.routePath,
        error: serializeError(err),
      });
    }
    return res;
  });
  app.notFound((c) => problemFor(c, 'not_found'));

  registerHealthRoutes(app, opts.db, log, opts.expectedEnv);

  const v1 = new Hono<AppEnv>();
  const deps = {
    db: opts.db,
    log,
    sms: opts.sms,
    webBaseUrl: opts.webBaseUrl ?? 'http://localhost:3001',
    files: opts.files,
    alertsSecret: opts.alertsSecret,
    mailer: opts.mailer,
    clientIp: opts.clientIp,
    countKey: (kind: 'ip' | 'phone', value: string) => hashFor(opts.otpPepper, kind, value),
    botCheck: opts.botCheck,
  };
  registerModuleRoutes(v1, deps);
  registerAuthRoutes(v1, {
    ...deps,
    auth: { jwt: opts.jwt, otpPepper: opts.otpPepper, accessTtlSeconds: opts.accessTtlSeconds ?? 900, totpKey: opts.totpKey },
    sms: opts.sms,
    whatsappWebhook: opts.whatsappWebhook,
  });
  app.route('/v1', v1);
  return app;
}
