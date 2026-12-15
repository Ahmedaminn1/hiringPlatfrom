import type { Db } from '../db/session.js';
import type { Mailer } from '../shared/mailer.js';
import type { Logger } from '../types.js';

/** The signature that lets an unsubscribe link work without signing in: HMAC-SHA256 of the candidate id, keyed from the JWT secret. */
export async function unsubscribeSignature(secret: string, candidateId: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`job-alert-unsubscribe:${candidateId}`));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function unsubscribeSignatureValid(secret: string, candidateId: string, signature: string): Promise<boolean> {
  const expected = await unsubscribeSignature(secret, candidateId);
  if (expected.length !== signature.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
  return diff === 0;
}

interface PendingRow {
  candidate_id: string;
  email: string;
  jobs: Array<{ title: string; company: string | null; city: string; slug: string }>;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The digest: Arabic first, English below. Job texts are escaped; the only links are to the site. */
export function digestEmail(rows: PendingRow['jobs'], webBaseUrl: string, unsubscribeUrl: string) {
  const link = (slug: string) => `${webBaseUrl}/jobs/${encodeURIComponent(slug)}`;
  const line = (j: PendingRow['jobs'][number]) => `${j.title}${j.company ? ` — ${j.company}` : ''} (${j.city})`;
  const subject = rows.length === 1 ? 'وظيفة جديدة على وظفني تناسبك' : `${rows.length} وظايف جديدة على وظفني تناسبك`;
  const text = [
    'وظايف جديدة على وظفني:',
    ...rows.map((j) => `- ${line(j)}\n  ${link(j.slug)}`),
    '',
    `لإلغاء التنبيهات: ${unsubscribeUrl}`,
    '',
    'New jobs on Wuzzafny (وظفني):',
    ...rows.map((j) => `- ${line(j)}\n  ${link(j.slug)}`),
    '',
    `Unsubscribe: ${unsubscribeUrl}`,
  ].join('\n');
  const items = rows
    .map(
      (j) =>
        `<li style="margin:0 0 12px"><a href="${esc(link(j.slug))}" style="font-weight:700;color:#0a7c5a">${esc(j.title)}</a><br><span style="color:#475569">${esc(j.company ?? '')}${j.company ? ' · ' : ''}${esc(j.city)}</span></li>`,
    )
    .join('');
  const html = `<div dir="rtl" style="font-family:Arial,sans-serif;line-height:1.7;color:#0f172a"><h2 style="margin:0 0 12px">وظايف جديدة على وظفني</h2><ul style="padding-inline-start:20px">${items}</ul><p style="color:#475569;font-size:13px">وصلك الإيميل ده لأنك فعّلت تنبيهات الوظايف. <a href="${esc(unsubscribeUrl)}">إلغاء التنبيهات</a> · You get this because you turned on job alerts. <a href="${esc(unsubscribeUrl)}">Unsubscribe</a></p></div>`;
  return { subject, text, html };
}

/**
 * Sends the job-alert digests that are due (migration 039 decides who: consent, email, an hour since the last one (3 days for v1 consents), new jobs in their
 * fields). A candidate is marked done only after their email was accepted, so a failure is tried again on the next run.
 * Runs through the cron login; the addresses are never logged.
 */
export async function sendJobAlerts(
  db: Db,
  mailer: Mailer,
  log: Logger,
  opts: { webBaseUrl: string; secret: string; limit?: number },
): Promise<{ sent: number; failed: number }> {
  const rows = await db.transaction(
    async (tx) => (await tx.query<PendingRow>('SELECT candidate_id, email, jobs FROM app.job_alert_pending($1)', [opts.limit ?? 50])).rows,
  );
  const done: string[] = [];
  let failed = 0;
  for (const r of rows) {
    try {
      const sig = await unsubscribeSignature(opts.secret, r.candidate_id);
      const unsubscribeUrl = `${opts.webBaseUrl}/alerts/unsubscribe?c=${r.candidate_id}&s=${sig}`;
      await mailer.send({ to: r.email, ...digestEmail(r.jobs, opts.webBaseUrl, unsubscribeUrl), unsubscribeUrl });
      done.push(r.candidate_id);
    } catch (e) {
      failed++;
      log.error('job_alert_send_failed', { reason: e instanceof Error ? e.message.slice(0, 60) : 'unknown' });
    }
  }
  if (done.length) await db.transaction((tx) => tx.query('SELECT app.job_alert_done($1::uuid[])', [done]));
  return { sent: done.length, failed };
}
