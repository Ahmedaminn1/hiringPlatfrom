import { msg } from '../../lib/i18n/lang';
import { cookies } from 'next/headers';
import type { ReactNode } from 'react';
import { ADMIN_ACCESS_COOKIE, ADMIN_REFRESH_COOKIE } from '../../lib/admin-session';
import { SideMenu, type MenuGroup } from '../side-menu';
import { adminLogout } from './actions';
import { getLangAndT } from '../../lib/i18n/server';

// The admin menu, shown only to a signed-in admin (the sign-in page has none). A side column on a wide screen,
// a row that scrolls sideways on a phone.
const GROUPS: MenuGroup[] = [
  {
    title: msg('الشغل اليومي'),
    links: [
      { href: '/admin', label: msg('نظرة عامة'), exact: true, icon: 'grid' },
      { href: '/admin/jobs', label: msg('مراجعة الوظايف'), icon: 'briefcase' },
      { href: '/admin/reports', label: msg('البلاغات'), icon: 'flag' },
      { href: '/admin/appeals', label: msg('الاعتراضات'), icon: 'chat' },
      { href: '/admin/deletions', label: msg('مسح البيانات'), icon: 'trash' },
    ],
  },
  {
    title: msg('الشركات'),
    links: [
      { href: '/admin/companies', label: msg('شركة جديدة'), exact: true, icon: 'building' },
      { href: '/admin/companies/all', label: msg('التوثيق والاشتراكات'), icon: 'shield' },
      { href: '/admin/internships', label: msg('دفعات التدريب'), icon: 'cap' },
    ],
  },
  {
    title: msg('المنصة'),
    links: [
      { href: '/admin/settings', label: msg('الإعدادات'), icon: 'sliders' },
      { href: '/admin/audit', label: msg('سجل العمليات'), icon: 'clipboard' },
      { href: '/admin/runs', label: msg('المهام المجدولة'), icon: 'clock' },
    ],
  },
];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const jar = await cookies();
  const signedIn = Boolean(jar.get(ADMIN_ACCESS_COOKIE)?.value || jar.get(ADMIN_REFRESH_COOKIE)?.value);
  if (!signedIn) return <>{children}</>;
  return (
    <SideMenu
      label={t('قايمة الإدارة')}
      tone="admin"
      groups={GROUPS}
      footer={
        <form action={adminLogout}>
          <button className="button secondary" type="submit">
            {t('خروج')}
          </button>
        </form>
      }
    >
      {children}
    </SideMenu>
  );
}
