import type { Logger } from '../types.js';
import type { Mailer } from './mailer.js';

/** The email that carries a one-time "choose your password" link: to company staff, or to the platform's own team. */
export interface SetupInvite {
  name?: string | null;
  company?: string | null;
  link: string;
  /** An account on the admin dashboard, not a company's. */
  admin?: boolean;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const SEND_TIMEOUT_MS = 8000;

/** Arabic first, English below. Names are escaped; the only link is the site's own. */
export function setupEmail({ name, company, link, admin }: SetupInvite) {
  const subject = admin
    ? 'حسابك في لوحة إدارة وظفني جاهز — اعمل الباسورد'
    : company
      ? `حساب «${company}» على وظفني جاهز — اعمل الباسورد`
      : 'حسابك على وظفني جاهز — اعمل الباسورد';
  const hello = name ? `أهلا ${name}،` : 'أهلا،';
  const intro = admin
    ? 'اتعمل لك حساب في لوحة إدارة وظفني.'
    : company
      ? `اتعمل لك حساب على وظفني لشركة «${company}».`
      : 'اتعمل لك حساب شركة على وظفني.';
  const next = admin ? 'فاضل خطوة واحدة: اختار الباسورد وادخل على لوحة الإدارة.' : 'فاضل خطوة واحدة: اختار الباسورد وادخل على لوحة الشركة.';
  const note = 'اللينك ليك إنت بس: بيشتغل مرة واحدة ولمدة 72 ساعة. لو مكنتش مستني الإيميل ده، تجاهله.';
  const english = `Your Wuzzafny ${admin ? 'admin' : 'company'} account is ready. Use the button to choose your password (one use, valid for 72 hours).`;
  const text = [hello, intro, '', 'اعمل الباسورد من هنا:', link, '', note, '', english, link].join('\n');
  const html = `<div dir="rtl" style="background:#f4f6fb;padding:24px;font-family:Arial,sans-serif;color:#0f172a;line-height:1.8">
<div style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden">
<div style="background:#0a7c5a;color:#ffffff;padding:18px 28px;font-size:20px;font-weight:700">وظفني · Wuzzafny</div>
<div style="padding:28px">
<p style="margin:0 0 8px;font-size:18px;font-weight:700">${esc(hello)}</p>
<p style="margin:0 0 24px">${esc(intro)}<br>${next}</p>
<p style="margin:0 0 24px;text-align:center"><a href="${esc(link)}" style="display:inline-block;background:#0a7c5a;color:#ffffff;text-decoration:none;font-weight:700;padding:14px 32px;border-radius:10px">اعمل الباسورد</a></p>
<p style="margin:0 0 16px;color:#475569;font-size:13px">${esc(note)}</p>
<p style="margin:0 0 4px;color:#475569;font-size:13px">الزرار مش شغال؟ انسخ اللينك ده في المتصفح:</p>
<p dir="ltr" style="margin:0 0 20px;font-size:12px;word-break:break-all"><a href="${esc(link)}" style="color:#0a7c5a">${esc(link)}</a></p>
<p dir="ltr" style="margin:0;border-top:1px solid #e2e8f0;padding-top:14px;color:#64748b;font-size:12px">${english}</p>
</div></div></div>`;
  return { subject, text, html };
}

/**
 * True when the email provider accepted the message. Never throws: the account exists whatever happens here, and the person who
 * made it still gets the link on screen. Neither the address nor the link is logged.
 */
export async function sendSetupEmail(mailer: Mailer | undefined, log: Logger, to: string, invite: SetupInvite): Promise<boolean> {
  if (!mailer) return false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      mailer.send({ to, ...setupEmail(invite) }),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('mail_timeout')), SEND_TIMEOUT_MS);
      }),
    ]);
    return true;
  } catch (e) {
    log.error('setup_email_failed', { reason: e instanceof Error ? e.message.slice(0, 160) : 'unknown' });
    return false;
  } finally {
    clearTimeout(timer);
  }
}
