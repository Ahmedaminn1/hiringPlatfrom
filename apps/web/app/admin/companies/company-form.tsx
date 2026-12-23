'use client';

import { useActionState } from 'react';
import { SetupLinkResult } from '../../setup-link-result';
import { keepFields } from '../../../lib/keep-fields';
import { dateTimeLabel } from '../../../lib/labels';
import { createCompanyAction, type CreateCompanyState } from './actions';
import { useLoc } from '../../../lib/i18n/client';

export interface Prefill {
  lead_id?: string;
  name?: string;
  owner_name?: string;
  owner_email?: string;
}

export function CompanyForm({ prefill }: { prefill: Prefill }) {
  const loc = useLoc();
  const { t } = loc;
  const [state, action, pending] = useActionState<CreateCompanyState, FormData>(createCompanyAction, {});

  if (state.created) {
    const { name, email, link, expires, emailed } = state.created;
    return (
      <section className="notice" aria-label={t('الشركة اتعملت')}>
        <p role="status">{t('اتعملت «{name}».', { name })}</p>
        <SetupLinkResult id="setup-link" email={email} link={link} emailed={emailed} />
        <p className="hint">
          {t(emailed ? 'اللينك بيشتغل مرة واحدة لحد {date}.' : 'انسخه دلوقتي: مش هيظهر تاني. بيشتغل مرة واحدة لحد {date}.', {
            date: dateTimeLabel(expires, loc) ?? '',
          })}
        </p>
        {/* A full load, so the form starts empty and the link is gone. */}
        <a className="button secondary" href="/admin/companies">
          {t('شركة تانية')}
        </a>
      </section>
    );
  }

  const field = (name: 'name' | 'owner_name' | 'owner_email') => ({
    id: name,
    name,
    defaultValue: prefill[name],
    'aria-required': true,
    required: true,
    'aria-invalid': state.field === name ? true : undefined,
    'aria-describedby': state.field === name ? 'company-error' : undefined,
  });

  return (
    <form action={action} onSubmit={keepFields(action)} className="form" noValidate>
      {prefill.lead_id ? <input type="hidden" name="lead_id" value={prefill.lead_id} /> : null}
      <label htmlFor="name">{t('اسم الشركة')}</label>
      <input {...field('name')} type="text" maxLength={200} />
      <label htmlFor="industry">{t('مجال الشغل (اختياري)')}</label>
      <input id="industry" name="industry" type="text" maxLength={120} />
      <label htmlFor="owner_name">{t('اسم صاحب الحساب')}</label>
      <input {...field('owner_name')} type="text" maxLength={120} />
      <label htmlFor="owner_email">{t('إيميله')}</label>
      <input {...field('owner_email')} type="email" dir="ltr" autoComplete="off" />
      {state.error ? (
        <p id="company-error" className="error" role="alert">
          {state.error}
        </p>
      ) : null}
      <button className="button" type="submit" disabled={pending}>
        {pending ? t('بنعمل الشركة…') : t('اعمل الشركة')}
      </button>
    </form>
  );
}
