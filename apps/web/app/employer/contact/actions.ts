'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { ApiError } from '../../../lib/api';
import { setMyContact } from '../../../lib/company';
import { requireStaffToken } from '../../../lib/staff-session';
import { getT } from '../../../lib/i18n/server';
import { toPhone } from '../../../lib/phone';

export interface ContactState {
  done?: boolean;
  error?: string;
}

const HERE = '/employer/contact';

const num = (v: FormDataEntryValue | null): number | null => {
  const s = String(v ?? '').trim();
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
};

export async function saveContactAction(_prev: ContactState, form: FormData): Promise<ContactState> {
  const t = await getT();
  const token = await requireStaffToken(HERE);
  const typedPhone = String(form.get('phone') ?? '').trim();
  const phone = typedPhone ? (toPhone(typedPhone, String(form.get('phone_cc') ?? '') || undefined) ?? '') : '';
  const email = String(form.get('email') ?? '').trim();
  const address = String(form.get('address') ?? '').trim();
  const lat = num(form.get('lat'));
  const lng = num(form.get('lng'));
  const about = String(form.get('about') ?? '').trim();
  const city = String(form.get('city') ?? '').trim();
  const website = String(form.get('website') ?? '').trim();
  const founded = num(form.get('founded_year'));
  const size_band = String(form.get('size_band') ?? '').trim();
  const industry = String(form.get('industry') ?? '').trim();
  const benefits = String(form.get('benefits') ?? '')
    .split('\n')
    .map((x) => x.trim())
    .filter(Boolean);
  if (typedPhone && !phone) return { error: t('الرقم مش مظبوط للبلد اللي اخترتها.') };
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: t('الإيميل مش مظبوط.') };
  if (address.length > 300) return { error: t('العنوان طويل (300 حرف بالكتير).') };
  if (about.length > 1500) return { error: t('نبذة الشركة طويلة (1500 حرف بالكتير).') };
  if (city.length > 60) return { error: t('اسم المدينة طويل (60 حرف بالكتير).') };
  if (website && !/^https?:\/\/[^\s]+$/.test(website)) return { error: t('الموقع لازم يبدأ بـ https:// أو http://') };
  if (website.length > 200) return { error: t('رابط الموقع طويل (200 حرف بالكتير).') };
  if (founded !== null && (!Number.isInteger(founded) || founded < 1900 || founded > new Date().getFullYear())) {
    return { error: t('سنة التأسيس مش مظبوطة.') };
  }
  if (industry.length > 80) return { error: t('اسم المجال طويل (80 حرف بالكتير).') };
  if (benefits.length > 10 || benefits.some((b) => b.length > 120)) {
    return { error: t('المزايا لحد 10 سطور، وكل سطر لحد 120 حرف.') };
  }
  try {
    const r = await setMyContact(
      { phone, email, address, lat, lng, about, city, benefits, website, founded_year: founded, size_band, industry },
      token,
    );
    if (!r.ok) {
      if (r.problem.status === 401) redirect(`/employer/session/refresh?next=${encodeURIComponent(HERE)}`);
      if (r.problem.status === 403) return { error: t('صاحب الشركة بس هو اللي يقدر يغير البيانات دي.') };
      return { error: r.problem.message_ar };
    }
  } catch (e) {
    if (e instanceof ApiError) return { error: t('مقدرناش نحفظ البيانات دلوقتي. جرب تاني بعد شوية.') };
    throw e;
  }
  revalidatePath(HERE);
  return { done: true };
}
