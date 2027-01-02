import { msg } from '../../lib/i18n/lang';
import { cookies } from 'next/headers';
import type { ReactNode } from 'react';
import { ADMIN_ACCESS_COOKIE, ADMIN_REFRESH_COOKIE } from '../../lib/admin-session';
import { Icon } from '../icons';
import { SideMenu, type MenuGroup } from '../side-menu';
import { adminLogout } from './actions';
import { getReports } from '../../lib/admin';
import { adminMe, can, isOwner } from '../../lib/admin-me';
import { requireAdminToken } from '../../lib/admin-session';
import { getLangAndT } from '../../lib/i18n/server';
import './team/side-who.css';

// The admin menu, shown only to a signed-in admin (the sign-in page has none). A side column on a wide screen,
// a row that scrolls sideways on a phone.
type Link = MenuGroup['links'][number] & { needs?: string | 'owner' };
const GROUPS: (Omit<MenuGroup, 'links'> & { links: Link[] })[] = [
  {
    title: msg('الشغل اليومي'),
    links: [
      { href: '/admin', label: msg('نظرة عامة'), exact: true, icon: 'grid' },
      { href: '/admin/reports', needs: 'reports.view', label: msg('البلاغات'), icon: 'flag' },
      { href: '/admin/appeals', needs: 'appeals.view', label: msg('الاعتراضات'), icon: 'chat' },
      { href: '/admin/deletions', needs: 'deletions.view', label: msg('مسح البيانات'), icon: 'trash' },
    ],
  },
  {
    title: msg('الشركات'),
    links: [
      { href: '/admin/browse/companies', needs: 'companies.view', label: msg('الشركات'), icon: 'building' },
      { href: '/admin/browse/jobs', needs: 'companies.view', label: msg('الوظايف'), icon: 'briefcase' },
      { href: '/admin/browse/applicants', needs: 'applicants.view', label: msg('المتقدمين'), icon: 'users' },
      { href: '/admin/cvs', needs: 'cvs.view', label: msg('السير الذاتية'), icon: 'card' },
      { href: '/admin/companies', needs: 'companies.manage', label: msg('شركة جديدة'), exact: true, icon: 'building' },
      { href: '/admin/companies/all', needs: 'verification.view', label: msg('التوثيق والاشتراكات'), icon: 'shield' },
      { href: '/admin/packages', needs: 'packages.view', label: msg('الباقات'), icon: 'wallet' },
      { href: '/admin/internships', needs: 'internships.view', label: msg('دفعات التدريب'), icon: 'cap' },
    ],
  },
  {
    title: msg('المنصة'),
    links: [
      { href: '/admin/team', needs: 'owner', label: msg('فريق الإدارة'), icon: 'users' },
      { href: '/admin/settings', needs: 'owner', label: msg('الإعدادات'), icon: 'sliders' },
      { href: '/admin/whatsapp', needs: 'whatsapp.view', label: msg('رسايل الواتساب'), icon: 'phone' },
      { href: '/admin/audit', needs: 'audit.view', label: msg('سجل العمليات'), icon: 'clipboard' },
      { href: '/admin/runs', needs: 'runs.view', label: msg('المهام المجدولة'), icon: 'clock' },
    ],
  },
];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const jar = await cookies();
  const signedIn = Boolean(jar.get(ADMIN_ACCESS_COOKIE)?.value || jar.get(ADMIN_REFRESH_COOKIE)?.value);
  if (!signedIn) return <>{children}</>;
  // Open reports show as a number beside "البلاغات" on every admin page. A failure only hides the number.
  const me = await adminMe();
  const open = !can(me, 'reports.view')
    ? 0
    : await requireAdminToken('/admin')
        .then((token) => getReports(token))
        .then(
          (r) => (r.ok ? r.data.filter((x) => x.status !== 'decided').length : 0),
          () => 0,
        );
  // Only the pages this account may open.
  const groups = GROUPS.map((g) => ({
    ...g,
    links: g.links
      .filter((l) => !l.needs || (l.needs === 'owner' ? isOwner(me) : can(me, l.needs)))
      .map((l) => (l.href === '/admin/reports' ? { ...l, badge: open } : l)),
  })).filter((g) => g.links.length > 0);
  return (
    <SideMenu
      label={t('قايمة الإدارة')}
      tone="admin"
      groups={groups}
      header={
        me?.department ? (
          <p className="side-who">
            <strong>
              <bdi>{me.department}</bdi>
            </strong>
            <span>
              <bdi>{me.full_name}</bdi>
            </span>
          </p>
        ) : null
      }
      footer={
        <form action={adminLogout}>
          <button className="button secondary logout" type="submit" aria-label={t('خروج')}>
            <Icon name="logout" />
            <span>{t('خروج')}</span>
          </button>
        </form>
      }
    >
      {children}
    </SideMenu>
  );
}
