'use server';

import { headers } from 'next/headers';
import { ApiError } from '../../lib/api';
import { readCvForm, type CvField } from '../../lib/cv-form';
import { sendCvLead } from '../../lib/cv-leads';
import { msg } from '../../lib/i18n/lang';
import { getT } from '../../lib/i18n/server';
import { splitPhone } from '../../lib/phone';

export interface CvState {
  /** Who it is from and the number they will be called on, once it is in. */
  sent?: { name: string; phone: string };
  error?: string;
  /** The field the refusal is about; without one it is about the whole form. */
  field?: CvField;
}

const REFUSED: Record<string, { text: string; field?: CvField }> = {
  cv_type_not_allowed: { field: 'file', text: msg('الملف لازم يكون PDF أو Word أو صورة (JPG أو PNG).') },
  payload_too_large: { field: 'file', text: msg('الملف أكبر من 5 ميجا. صغره، أو ابعت لينك بداله.') },
  cv_or_link_required: { field: 'file', text: msg('ارفع الـ CV، أو ضيف لينك بداله.') },
  too_many_requests: { text: msg('اتبعت أكتر من مرة النهارده من الرقم ده أو من نفس النت. جرب تاني بكرة.') },
  bot_check_failed: { text: msg('فحص الأمان ما كملش. استنى ثانية وابعت تاني.') },
};

export async function cvAction(_prev: CvState, form: FormData): Promise<CvState> {
  const t = await getT();
  const { values, file, problems } = readCvForm(form);
  const [first] = Object.entries(problems) as [CvField, string][];
  if (first) return { field: first[0], error: t(first[1]) };

  const body = new FormData();
  for (const [k, v] of Object.entries(values)) body.set(k, v);
  if (file) body.set('file', file, file.name);
  for (const k of ['website', 'cf-turnstile-response']) {
    const v = form.get(k);
    if (typeof v === 'string' && v) body.set(k, v);
  }
  try {
    const r = await sendCvLead(body, (await headers()).get('cf-connecting-ip') ?? undefined);
    if (r.ok) {
      const { iso, number } = splitPhone(values.phone!);
      return { sent: { name: firstName(values.full_name!), phone: iso === 'EG' ? number : values.phone! } };
    }
    const refused = REFUSED[r.problem.code];
    return refused ? { field: refused.field, error: t(refused.text) } : { error: t(r.problem.message_ar) };
  } catch (e) {
    if (e instanceof ApiError) return { error: t('مقدرناش نوصل للخدمة دلوقتي. جرب تاني.') };
    throw e;
  }
}

/** "منى", but "عبد الرحمن" and "أبو بكر": a first name can take two words. */
function firstName(full: string): string {
  const [a = '', b] = full.split(/\s+/);
  return b && (b.startsWith('ال') || /^(عبد|أبو|ابو|أم|ام)$/.test(a)) ? `${a} ${b}` : a;
}
