'use client';

import { useActionState, useEffect } from 'react';
import { trackPixel } from '../../meta-pixel';
import { keepFields } from '../../../lib/keep-fields';
import { joinAction, type JoinState } from './actions';
import { useT } from '../../../lib/i18n/client';
import { PhoneInput } from '../../phone-input';

export function JoinForm() {
  const t = useT();
  const [state, action, pending] = useActionState<JoinState, FormData>(joinAction, {});
  useEffect(() => {
    if (state.sent) trackPixel('Lead');
  }, [state.sent]);
  if (state.sent)
    return (
      <p className="notice" role="status">
        {t('طلبكم وصل. هنتصل بيكم على الرقم اللي كتبته.')}
      </p>
    );
  return (
    <form action={action} onSubmit={keepFields(action)} className="form" noValidate>
      <label htmlFor="company_name">{t('اسم الشركة')}</label>
      <input id="company_name" name="company_name" type="text" maxLength={200} required />
      <label htmlFor="contact_name">{t('اسمك')}</label>
      <input id="contact_name" name="contact_name" type="text" maxLength={120} required autoComplete="name" />
      <label htmlFor="phone">{t('رقم الموبايل')}</label>
      <PhoneInput id="phone" required />
      <label htmlFor="email">{t('الإيميل')}</label>
      <input id="email" name="email" type="email" dir="ltr" required autoComplete="email" />
      <label htmlFor="industry">{t('مجال الشركة')}</label>
      <input id="industry" name="industry" type="text" maxLength={120} required placeholder={t('مثال: تجارة، مصانع، خدمات')} />
      <label htmlFor="city">{t('المدينة')}</label>
      <input id="city" name="city" type="text" maxLength={60} required autoComplete="address-level2" />
      <label htmlFor="founded_year">{t('الشركة بدأت سنة كام؟')}</label>
      <input
        id="founded_year"
        name="founded_year"
        type="number"
        inputMode="numeric"
        min={1900}
        max={2100}
        required
        dir="ltr"
        placeholder="2015"
      />
      <label htmlFor="website">{t('موقع الشركة أو صفحتها (اختياري)')}</label>
      <input id="website" name="website" type="text" dir="ltr" maxLength={200} autoComplete="url" />
      <label htmlFor="about">{t('نبذة عن الشركة')}</label>
      <textarea id="about" name="about" rows={4} maxLength={1500} required />
      <label htmlFor="need">{t('محتاجين إيه؟')}</label>
      <textarea id="need" name="need" rows={4} maxLength={2000} required />
      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}
      <button className="button" type="submit" disabled={pending}>
        {pending ? t('بنبعت…') : t('ابعت الطلب')}
      </button>
    </form>
  );
}
