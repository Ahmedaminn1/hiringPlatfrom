import type { ReactNode } from 'react';
import { getLangAndT } from '../lib/i18n/server';
import { numberLabel } from '../lib/labels';
import { Icon, type IconName } from './icons';
import { Wordmark } from './logo';
import { NavLink } from './nav-link';
import { SideToggle } from './side-toggle';

export interface MenuGroup {
  title: string;
  links: { href: string; label: string; exact?: boolean; icon?: IconName; badge?: number }[];
}

/** One colour per part of the menu; the pages under it take the same one (look.css). */
const TONES = { admin: ['teal', 'plum', 'steel'], company: ['teal', 'plum'] };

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
  const loc = await getLangAndT();
  const { t } = loc;
  return (
    <div className="shell">
      <div className="side-col">
        <nav className={`side ${tone}`} aria-label={t(label)}>
          <SideToggle openLabel={t('افتح القايمة')} closeLabel={t('اقفل القايمة')} />
          <p className="side-brand">
            <Wordmark height={26} />
            <small>{t(tone === 'admin' ? 'لوحة الإدارة' : 'حساب الشركات')}</small>
          </p>
          {header}
          {groups.map((g, i) => (
            <div key={g.title} className="side-group" data-tone={TONES[tone][i]}>
              <p aria-hidden="true">{t(g.title)}</p>
              {g.links.map((l) => (
                <NavLink key={l.href} href={l.href} exact={l.exact}>
                  {l.icon ? <Icon name={l.icon} /> : null}
                  <span>{t(l.label)}</span>
                  {l.badge ? (
                    <b className="side-badge" aria-label={t('{n} جديد', { n: l.badge })}>
                      {numberLabel(l.badge, loc)}
                    </b>
                  ) : null}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        {footer ? <div className="side-exit">{footer}</div> : null}
      </div>
      <div className="shell-main">{children}</div>
    </div>
  );
}
