'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Icon } from './icons';
import { useLoc } from '../lib/i18n/client';
import { numberLabel } from '../lib/labels';

/** The signed-in candidate's menu in the header: the profile (CV and details) first, then the rest of their account. */
export function AccountMenu({
  offers = 0,
  interviews = 0,
  photo = false,
  completeness = null,
}: {
  offers?: number;
  interviews?: number;
  photo?: boolean;
  completeness?: number | null;
}) {
  const loc = useLoc();
  const { t } = loc;
  const total = offers + interviews;
  const ref = useRef<HTMLDetailsElement>(null);
  const path = usePathname();
  // A photo that does not load (a lapsed session, a lost connection) gives way to the plain button, not a broken picture.
  const [broken, setBroken] = useState(false);
  const img = useRef<HTMLImageElement>(null);
  useEffect(() => {
    // It may have failed before the page's script was ready to hear about it.
    if (img.current?.complete && img.current.naturalWidth === 0) setBroken(true);
  }, []);
  const showPhoto = photo && !broken;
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
    <details className={showPhoto ? 'acct has-photo' : 'acct'} ref={ref}>
      <summary aria-label={t('ملفي')}>
        {showPhoto ? (
          <img ref={img} className="acct-photo" src="/me/photo/file" alt="" width={40} height={40} onError={() => setBroken(true)} />
        ) : (
          <>
            <Icon name="user" />
            <span>{t('ملفي')}</span>
          </>
        )}
        {total > 0 ? (
          <span className="acct-dot" aria-label={t('{n} مستنيين ردك', { n: total })}>
            {numberLabel(total, loc)}
          </span>
        ) : null}
      </summary>
      <div className="acct-panel">
        <Link href="/me/profile" className="acct-head">
          <span className="acct-head-top">
            <span className="acct-head-title">{t('ملفي الشخصي')}</span>
            {completeness !== null ? (
              <span className="acct-pct" aria-label={t('اكتمال الملف {n}٪', { n: completeness })}>
                {t('{n}٪', { n: completeness })}
              </span>
            ) : null}
          </span>
          <span className="acct-head-sub">{t('السيرة الذاتية والمعلومات')}</span>
        </Link>
        <nav aria-label={t('حسابي')} className="acct-list">
          <Link href="/me/offers" className="acct-row">
            <span className="acct-ico">
              <Icon name="award" />
            </span>
            <span className="acct-label">{t('عروض الشغل')}</span>
            {offers > 0 ? <span className="acct-new">{t('{n} جديد', { n: offers })}</span> : null}
          </Link>
          <Link href="/me/interviews" className="acct-row">
            <span className="acct-ico">
              <Icon name="clock" />
            </span>
            <span className="acct-label">{t('المقابلات')}</span>
            {interviews > 0 ? <span className="acct-count">{numberLabel(interviews, loc)}</span> : null}
          </Link>
          <Link href="/me/alerts" className="acct-row">
            <span className="acct-ico">
              <Icon name="bell" />
            </span>
            <span className="acct-label">{t('تنبيهات الوظايف')}</span>
          </Link>
          <Link href="/me/applications" className="acct-row">
            <span className="acct-ico">
              <Icon name="briefcase" />
            </span>
            <span className="acct-label">{t('طلباتي')}</span>
          </Link>
          <Link href="/me/saved" className="acct-row">
            <span className="acct-ico">
              <Icon name="bookmark" />
            </span>
            <span className="acct-label">{t('المحفوظة')}</span>
          </Link>
          <Link href="/me/internships" className="acct-row">
            <span className="acct-ico">
              <Icon name="cap" />
            </span>
            <span className="acct-label">{t('تدريبي')}</span>
          </Link>
          <Link href="/me/onboarding" className="acct-row">
            <span className="acct-ico">
              <Icon name="clipboard" />
            </span>
            <span className="acct-label">{t('استلامي')}</span>
          </Link>
        </nav>
        <hr />
        <nav aria-label={t('الحساب والخصوصية')} className="acct-list">
          <Link href="/me/account?reset=1" className="acct-row">
            <span className="acct-ico">
              <Icon name="shield" />
            </span>
            <span className="acct-label">{t('تغيير الباسورد')}</span>
          </Link>
          <Link href="/me/privacy" className="acct-row">
            <span className="acct-ico">
              <Icon name="eye" />
            </span>
            <span className="acct-label">{t('بياناتي وخصوصيتي')}</span>
          </Link>
        </nav>
        <form action="/logout" method="post" className="acct-out">
          <button type="submit">
            <Icon name="logout" />
            <span>{t('خروج')}</span>
          </button>
        </form>
      </div>
    </details>
  );
}
