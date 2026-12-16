'use client';

import { useActionState } from 'react';
import { useT } from '../../../lib/i18n/client';
import { MapView } from '../../map-view';
import { saveContactAction, type ContactState } from './actions';

interface Props {
  phone: string | null;
  email: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;
}

export function ContactForm({ phone, email, address, lat, lng }: Props) {
  const t = useT();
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
