'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { Icon } from './icons';
import { useT } from '../lib/i18n/client';
import { logout } from './me/applications/actions';

/** The signed-in candidate's menu in the header: the profile (CV and details) first, then the rest of their account. */
export function AccountMenu({ offers = 0, interviews = 0, photo = false }: { offers?: number; interviews?: number; photo?: boolean }) {
  const t = useT();
  const total = offers + interviews;
  const ref = useRef<HTMLDetailsElement>(null);
  const path = usePathname();
  // The header stays mounted between pages, so close the menu after a choice and when the visitor taps elsewhere.
  useEffect(() => {
    ref.current?.removeAttribute('open');
  }, [path]);
  useEffect(() => {
    const away = (e: Event) => {
      if (ref.current && !ref.current.contains(e.target as Node)) ref.current.removeAttribute('open');
    };
    document.addEventListener('click', away);
    return () => document.removeEventListener('click', away);
  }, []);
  return (
    <details className={photo ? 'acct has-photo' : 'acct'} ref={ref}>
      <summary aria-label={t('ملفي')}>
        {photo ? (
          <img className="acct-photo" src="/me/photo/file" alt="" width={40} height={40} />
        ) : (
          <>
            <Icon name="user" />
            <span>{t('ملفي')}</span>
          </>
        )}
        {total > 0 ? (
          <span className="acct-dot" aria-label={t('{n} مستنيين ردك', { n: total })}>
            {total}
          </span>
        ) : null}
      </summary>
      <div className="acct-panel">
        <Link href="/me/profile" className="acct-head">
          <span className="acct-head-title">{t('ملفي')}</span>
          <span className="acct-head-sub">{t('السيرة الذاتية والمعلومات')}</span>
        </Link>
        <Link href="/me/offers#offers" className="acct-row">
          <Icon name="award" />
          <span>{t('عروض الشغل')}</span>
          {offers > 0 ? <span className="acct-count">{offers}</span> : null}
        </Link>
        <Link href="/me/offers#interviews" className="acct-row">
          <Icon name="clock" />
          <span>{t('المقابلات')}</span>
          {interviews > 0 ? <span className="acct-count">{interviews}</span> : null}
        </Link>
        <Link href="/me/alerts" className="acct-row">
          <Icon name="chat" />
          <span>{t('تنبيهات الوظايف')}</span>
        </Link>
        <Link href="/me/applications" className="acct-row">
          <Icon name="briefcase" />
          <span>{t('طلباتي')}</span>
        </Link>
        <Link href="/me/saved" className="acct-row">
          <Icon name="flag" />
          <span>{t('المحفوظة')}</span>
        </Link>
        <Link href="/me/internships" className="acct-row">
          <Icon name="cap" />
          <span>{t('تدريبي')}</span>
        </Link>
        <Link href="/me/onboarding" className="acct-row">
          <Icon name="clipboard" />
          <span>{t('استلامي')}</span>
        </Link>
        <hr />
        <Link href="/me/account?reset=1" className="acct-row">
          <Icon name="shield" />
          <span>{t('تغيير الباسورد')}</span>
        </Link>
        <Link href="/me/privacy" className="acct-row">
          <Icon name="eye" />
          <span>{t('بياناتي وخصوصيتي')}</span>
        </Link>
        <hr />
        <form action={logout}>
          <button type="submit">{t('خروج')}</button>
        </form>
      </div>
    </details>
  );
}
