import type { Ctx } from '../types.js';

/** The host the web Worker calls through its service binding (apps/web/lib/api.ts). It is no public address. */
const BINDING_HOST = 'api.internal';

/**
 * The caller's IP. A call from the web Worker carries no CF-Connecting-IP of its own, so it names the visitor in
 * X-Visitor-IP; that header counts only on the binding's host, which nobody outside can reach. For every other call
 * Cloudflare sets CF-Connecting-IP itself and overwrites what the client sent.
 */
export const workersClientIp = (c: Ctx): string => {
  const visitor = new URL(c.req.url).hostname === BINDING_HOST ? c.req.header('x-visitor-ip') : undefined;
  return visitor ?? c.req.header('cf-connecting-ip') ?? 'unknown';
};
