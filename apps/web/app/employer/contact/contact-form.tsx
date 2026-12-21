'use client';

import { useActionState } from 'react';
import { useLoc, useT } from '../../../lib/i18n/client';
import { SIZE_BANDS, sizeBandLabel } from '../../../lib/labels';
import { MapView } from '../../map-view';
import { saveContactAction, type ContactState } from './actions';

interface Props {
  phone: string | null;
  email: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;
  about: string | null;
  city: string | null;
  benefits: string[];
  website: string | null;
  founded_year: number | null;
  size_band: string | null;
  industry: string | null;
}

export function ContactForm({ phone, email, address, lat, lng, about, city, benefits, website, founded_year, size_band, industry }: Props) {
  const t = useT();
  const loc = useLoc();
  const [state, action, pending] = useActionState<ContactState, FormData>(saveContactAction, {});
  return (
    <form action={action} className="form" aria-label={t('بيانات الشركة والموقع')} noValidate>
      <div className="field">
        <label htmlFor="c-phone">{t('موبايل الشركة')}</label>
        <input
          id="c-phone"
          name="phone"
          type="tel"
          dir="ltr"
          maxLength={20}
          defaultValue={phone ?? ''}
          autoComplete="off"
          placeholder="+20 100 123 4567"
        />
      </div>
      <div className="field">
        <label htmlFor="c-email">{t('إيميل الشركة')}</label>
        <input
          id="c-email"
          name="email"
          type="email"
          dir="ltr"
          maxLength={200}
          defaultValue={email ?? ''}
          autoComplete="off"
          placeholder="hr@company.com"
        />
      </div>
      <div className="field">
        <label htmlFor="c-industry">{t('مجال الشركة')}</label>
        <input id="c-industry" name="industry" type="text" maxLength={80} defaultValue={industry ?? ''} autoComplete="off" />
      </div>
      <div className="field">
        <label htmlFor="c-size">{t('عدد العاملين')}</label>
        <select id="c-size" name="size_band" defaultValue={size_band ?? ''}>
          <option value="">{t('مش محدد')}</option>
          {Object.keys(SIZE_BANDS).map((code) => (
            <option key={code} value={code}>
              {sizeBandLabel(code, loc)}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="c-founded">{t('سنة التأسيس')}</label>
        <input
          id="c-founded"
          name="founded_year"
          type="number"
          dir="ltr"
          min={1900}
          max={new Date().getFullYear()}
          defaultValue={founded_year ?? ''}
          autoComplete="off"
          placeholder="2010"
        />
      </div>
      <div className="field">
        <label htmlFor="c-website">{t('موقع الشركة على الإنترنت')}</label>
        <input
          id="c-website"
          name="website"
          type="url"
          dir="ltr"
          maxLength={200}
          defaultValue={website ?? ''}
          autoComplete="off"
          placeholder="https://www.company.com"
        />
      </div>
      <div className="field">
        <label htmlFor="c-city">{t('المدينة')}</label>
        <input id="c-city" name="city" type="text" maxLength={60} defaultValue={city ?? ''} autoComplete="off" />
      </div>
      <div className="field wide-field">
        <label htmlFor="c-about">{t('عن الشركة')}</label>
        <textarea id="c-about" name="about" rows={5} maxLength={1500} defaultValue={about ?? ''} />
      </div>
      <div className="field wide-field">
        <label htmlFor="c-benefits">{t('مزايا العمل (كل ميزة في سطر)')}</label>
        <textarea id="c-benefits" name="benefits" rows={4} defaultValue={benefits.join('\n')} />
      </div>
      <div className="field wide-field">
        <label htmlFor="c-address">{t('عنوان الشركة')}</label>
        <input id="c-address" name="address" type="text" maxLength={300} defaultValue={address ?? ''} autoComplete="off" />
      </div>
      <div className="wide-field">
        <p className="q">{t('موقع الشركة على الخريطة')}</p>
        <MapView lat={lat} lng={lng} editable label={t('خريطة موقع الشركة')} />
      </div>
      {state.done ? (
        <p className="notice" role="status">
          {t('حفظنا بيانات الشركة.')}
        </p>
      ) : null}
      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}
      <button className="button" type="submit" disabled={pending}>
        {pending ? t('بنحفظ…') : t('احفظ')}
      </button>
    </form>
  );
}
