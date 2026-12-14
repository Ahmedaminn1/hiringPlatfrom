'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { Icon } from './icons';
import { logout } from './me/applications/actions';

/** The signed-in candidate's menu in the header: the profile (CV and details) first, then the rest of their account. */
export function AccountMenu({ offers = 0, interviews = 0 }: { offers?: number; interviews?: number }) {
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
    <details className="acct" ref={ref}>
      <summary aria-label="ملفي">
        <Icon name="user" />
        <span>ملفي</span>
        {total > 0 ? (
          <span className="acct-dot" aria-label={`${total} مستنيين ردك`}>
            {total}
          </span>
        ) : null}
      </summary>
      <div className="acct-panel">
        <Link href="/me/profile">ملفي: السيرة الذاتية والمعلومات</Link>
        <Link href="/me/profile#offers" className="acct-row">
          عروض الشغل
          {offers > 0 ? <span className="acct-count">{offers}</span> : null}
        </Link>
        <Link href="/me/profile#interviews" className="acct-row">
          المقابلات
          {interviews > 0 ? <span className="acct-count">{interviews}</span> : null}
        </Link>
        <Link href="/me/applications">طلباتي</Link>
        <Link href="/me/internships">تدريبي</Link>
        <Link href="/me/onboarding">استلامي</Link>
        <Link href="/me/account?reset=1">تغيير الباسورد</Link>
        <Link href="/me/privacy">بياناتي وخصوصيتي</Link>
        <form action={logout}>
          <button type="submit">خروج</button>
        </form>
      </div>
    </details>
  );
}
