import type { ReactNode } from 'react';
import { getLangAndT } from '../lib/i18n/server';
import { Icon, type IconName } from './icons';
import { NavLink } from './nav-link';
import { SideToggle } from './side-toggle';

export interface MenuGroup {
  title: string;
  links: { href: string; label: string; exact?: boolean; icon?: IconName }[];
}

/**
 * The signed-in menu of the company and the admin: a dark column beside the page on a wide screen, one row that scrolls
 * sideways on a phone (docs/product/source/1-Core/screens).
 */
export async function SideMenu({
  label,
  tone,
  groups,
  header,
  footer,
  children,
}: {
  label: string;
  tone: 'admin' | 'company';
  groups: MenuGroup[];
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const { t } = await getLangAndT();
  return (
    <div className="shell">
      <nav className={`side ${tone}`} aria-label={t(label)}>
        <SideToggle openLabel={t('افتح القايمة')} closeLabel={t('اقفل القايمة')} />
        <p className="side-brand">
          <svg width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true">
            <rect width="36" height="36" rx="10" fill="#004549" />
            <path d="M8 12L13.5 24L18 15.5L22.5 24L28 12" stroke="#6CF8BB" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <strong>Wuzzafny</strong>
          <small>{t(tone === 'admin' ? 'لوحة الإدارة' : 'حساب الشركات')}</small>
        </p>
        {header}
        {groups.map((g) => (
          <div key={g.title} className="side-group">
            <p aria-hidden="true">{t(g.title)}</p>
            {g.links.map((l) => (
              <NavLink key={l.href} href={l.href} exact={l.exact}>
                {l.icon ? <Icon name={l.icon} /> : null}
                <span>{t(l.label)}</span>
              </NavLink>
            ))}
          </div>
        ))}
        {footer}
      </nav>
      <div className="shell-main">{children}</div>
    </div>
  );
}
