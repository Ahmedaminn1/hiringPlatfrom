import type { Db } from '../db/session.js';
import type { Mailer } from '../shared/mailer.js';
import type { Logger } from '../types.js';

interface PendingRow {
  history_id: string | number;
  email: string;
  to_status: string;
  job_title: string;
  company_name: string | null;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** What the candidate is told, in Arabic and English. A refusal says the plain fact, thanks them, and points to other jobs. */
function wording(status: string, job: string, company: string | null) {
  const who = company ?? 'الشركة';
  const whoEn = company ?? 'The company';
  if (status === 'hired') {
    return {
      subject: `مبروك: ${who} اختارتك لوظيفة ${job}`,
      ar: `${who} اختارتك لوظيفة «${job}». هتتواصل معاك الشركة بالتفاصيل.`,
      en: `${whoEn} chose you for the job "${job}". The company will contact you with the details.`,
    };
  }
  if (status === 'shortlisted') {
    return {
      subject: `طلبك لوظيفة ${job} في القايمة المختصرة`,
      ar: `${who} حطّت طلبك لوظيفة «${job}» في القايمة المختصرة.`,
      en: `${whoEn} put your application for "${job}" on the shortlist.`,
    };
  }
  return {
    subject: `بخصوص طلبك لوظيفة ${job}`,
    ar: `${who} قررت تكمّل مع مرشحين تانيين لوظيفة «${job}» المرة دي. شكرًا لوقتك، وفيه وظايف تانية على وظفني.`,
    en: `${whoEn} decided to go on with other candidates for "${job}" this time. Thank you for your time; there are other jobs on Wuzzafny.`,
  };
}

/** One email per status change: Arabic first, English below. The only link goes to the candidate's own applications page. */
export function statusEmail(row: Pick<PendingRow, 'to_status' | 'job_title' | 'company_name'>, webBaseUrl: string) {
  const w = wording(row.to_status, row.job_title, row.company_name);
  const link = `${webBaseUrl}/me/applications`;
  const text = [w.ar, `طلباتك: ${link}`, '', w.en, `Your applications: ${link}`].join('\n');
  const html = `<div dir="rtl" style="font-family:Arial,sans-serif;line-height:1.7;color:#0f172a"><p style="margin:0 0 12px">${esc(w.ar)}</p><p><a href="${esc(link)}" style="font-weight:700;color:#0a7c5a">طلباتك على وظفني</a></p><hr style="border:0;border-top:1px solid #e2e8f0;margin:16px 0"><div dir="ltr"><p style="margin:0 0 12px">${esc(w.en)}</p><p><a href="${esc(link)}" style="font-weight:700;color:#0a7c5a">Your applications on Wuzzafny</a></p></div></div>`;
  return { subject: w.subject, text, html };
}

/**
 * Sends the emails for applications a company moved to the shortlist, to hired, or to a refusal (migration 070 decides who and which change).
 * A change is marked done only after the provider accepted the email, so a failure is tried again on the next run. Addresses are never logged.
 */
export async function sendStatusEmails(
  db: Db,
  mailer: Mailer,
  log: Logger,
  opts: { webBaseUrl: string; limit?: number },
): Promise<{ sent: number; failed: number }> {
  const rows = await db.transaction(
    async (tx) =>
      (
        await tx.query<PendingRow>('SELECT history_id, email, to_status, job_title, company_name FROM app.status_email_pending($1)', [
          opts.limit ?? 50,
        ])
      ).rows,
  );
  const done: string[] = [];
  let failed = 0;
  for (const r of rows) {
    try {
      await mailer.send({ to: r.email, ...statusEmail(r, opts.webBaseUrl) });
      done.push(String(r.history_id));
    } catch (e) {
      failed++;
      log.error('status_email_send_failed', { reason: e instanceof Error ? e.message.slice(0, 60) : 'unknown' });
    }
  }
  if (done.length) await db.transaction((tx) => tx.query('SELECT app.status_email_done($1::bigint[])', [done]));
  return { sent: done.length, failed };
}
