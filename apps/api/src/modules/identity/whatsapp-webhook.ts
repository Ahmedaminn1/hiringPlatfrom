import { createHmac, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';

/** What Meta signs its calls with (the app secret) and the word it repeats when the address is registered. */
export interface WhatsAppWebhookConfig {
  appSecret: string;
  verifyToken: string;
}

const same = (a: string, b: string): boolean => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export const tokenMatches = (cfg: WhatsAppWebhookConfig, given: string | undefined): boolean =>
  given !== undefined && same(given, cfg.verifyToken);

/** X-Hub-Signature-256 is "sha256=" and the HMAC of the body exactly as it was sent. */
export const signatureMatches = (cfg: WhatsAppWebhookConfig, rawBody: string, header: string | undefined): boolean =>
  header !== undefined && same(header, `sha256=${createHmac('sha256', cfg.appSecret).update(rawBody).digest('hex')}`);

export interface DeliveryReport {
  messageId: string;
  status: 'sent' | 'delivered' | 'read' | 'failed';
  error: number | null;
}

const Status = z.object({
  id: z.string().min(1).max(500),
  status: z.enum(['sent', 'delivered', 'read', 'failed']),
  errors: z.array(z.object({ code: z.number().int() })).optional(),
});
const Payload = z.object({
  entry: z.array(z.object({ changes: z.array(z.object({ value: z.object({ statuses: z.array(z.unknown()).optional() }) })) })),
});

/** The delivery reports in a call. Everything else Meta sends (incoming messages, other events) is left alone. */
export function deliveryReports(body: unknown): DeliveryReport[] {
  const parsed = Payload.safeParse(body);
  if (!parsed.success) return [];
  return parsed.data.entry
    .flatMap((e) => e.changes)
    .flatMap((c) => c.value.statuses ?? [])
    .flatMap((s) => {
      const one = Status.safeParse(s);
      return one.success ? [{ messageId: one.data.id, status: one.data.status, error: one.data.errors?.[0]?.code ?? null }] : [];
    });
}
