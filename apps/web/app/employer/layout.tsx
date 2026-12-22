import { msg } from '../../lib/i18n/lang';
import type { ReactNode } from 'react';
import { cookies } from 'next/headers';
import { STAFF_ACCESS_COOKIE, STAFF_REFRESH_COOKIE } from '../../lib/staff-session';
import { Icon } from '../icons';
import { SideMenu, type MenuGroup } from '../side-menu';
import { getMyLogo } from '../../lib/company';
import { staffAccessTokenOrNull } from '../../lib/staff-session';
import { getLangAndT } from '../../lib/i18n/server';
import { staffLogoutAction } from './actions';

const GROUPS: MenuGroup[] = [
  {
    title: msg('التوظيف'),
    links: [
      { href: '/employer', label: msg('الوظايف'), exact: true, icon: 'briefcase' },
      { href: '/employer/shortlist', label: msg('القايمة المختصرة'), icon: 'users' },
      { href: '/employer/dashboard', label: msg('المؤشرات'), icon: 'chart' },
      { href: '/employer/talent-pool', label: msg('بنك المواهب'), icon: 'users' },
      { href: '/employer/employees', label: msg('الموظفين الجداد'), exact: true, icon: 'card' },
      { href: '/employer/employees/template', label: msg('قالب الاستلام'), icon: 'clipboard' },
      { href: '/employer/internships', label: msg('التدريب المدفوع'), icon: 'cap' },
      { href: '/employer/hire-results', label: msg('نتايج التعيين'), icon: 'award' },
      { href: '/employer/appeals', label: msg('الاعتراضات'), icon: 'chat' },
      { href: '/employer/hidden-jobs', label: msg('وظايف مخفية'), icon: 'eyeoff' },
    ],
  },
  {
    title: msg('الشركة'),
    links: [
      { href: '/employer/team', label: msg('الفريق'), icon: 'users' },
      { href: '/employer/verification', label: msg('التوثيق'), icon: 'shield' },
      { href: '/employer/logo', label: msg('الشعار والغلاف'), icon: 'award' },
      { href: '/employer/contact', label: msg('بيانات الشركة والموقع'), icon: 'pin' },
      { href: '/employer/subscription', label: msg('الاشتراك'), icon: 'wallet' },
      { href: '/employer/audit-log', label: msg('سجل المراجعة'), icon: 'clipboard' },
    ],
  },
];

// The company menu, shown only to a signed-in staff member (the sign-in page has none).
export default async function EmployerLayout({ children }: { children: ReactNode }) {
  const { t } = await getLangAndT();
  const jar = await cookies();
  const signedIn = Boolean(jar.get(STAFF_ACCESS_COOKIE)?.value || jar.get(STAFF_REFRESH_COOKIE)?.value);
  if (!signedIn) return <>{children}</>;
  // The company's own name and logo (if it uploaded one) at the top of its menu. A failure only hides them.
  const token = await staffAccessTokenOrNull();
  const me = token
    ? await getMyLogo(token).then(
        (r) => (r.ok ? r.data : null),
        () => null,
      )
    : null;
  const name = me?.name?.trim() || null;
  const header =
    me?.has_logo || name ? (
      <div className="side-company">
        {me?.has_logo ? (
          <span className="side-logo">
            <img src="/employer/logo/file" alt="" width={64} height={64} />
          </span>
        ) : null}
        {name ? <strong>{name}</strong> : null}
      </div>
    ) : null;
  return (
    <SideMenu
      label={t('قايمة الشركة')}
      tone="company"
      groups={GROUPS}
      header={header}
      footer={
        <form action={staffLogoutAction}>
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
