'use server';

import { ApiError } from '../../../lib/api';
import { toE164 } from '../../../lib/phone';
import { sendCompanyLead } from '../../../lib/privacy';
import { getT } from '../../../lib/i18n/server';

export interface JoinState {
  sent?: boolean;
  error?: string;
}

export async function joinAction(_prev: JoinState, form: FormData): Promise<JoinState> {
  const t = await getT();
  const text = (k: string) => String(form.get(k) ?? '').trim();
  const company_name = text('company_name');
  const contact_name = text('contact_name');
  const email = text('email');
  const need = text('need');
  const industry = text('industry');
  const city = text('city');
  const website = text('website');
  const about = text('about');
  const yearText = text('founded_year');
  const founded_year = yearText ? Number(yearText) : undefined;
  const phone = toE164(text('phone'), text('phone_cc'));
  // Everything but the website is asked for.
  if (!company_name || !contact_name || !text('phone') || !email || !industry || !city || !yearText || !about || !need)
    return { error: t('املا كل الخانات. موقع الشركة بس هو الاختياري.') };
  if (!phone) return { error: t('الرقم مش مظبوط للبلد اللي اخترتها.') };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: t('اكتب إيميل صح.') };
  if (founded_year === undefined || !Number.isInteger(founded_year) || founded_year < 1900 || founded_year > new Date().getFullYear())
    return { error: t('اكتب سنة تأسيس صح، زي 2015.') };
  try {
    const r = await sendCompanyLead({
      company_name,
      contact_name,
      phone,
      need,
      email,
      industry,
      city,
      founded_year,
      ...(website ? { website } : {}),
      about,
    });
    return r.ok ? { sent: true } : { error: r.problem.message_ar };
  } catch (e) {
    if (e instanceof ApiError) return { error: t('مقدرناش نوصل للخدمة دلوقتي. جرب تاني.') };
    throw e;
  }
}
