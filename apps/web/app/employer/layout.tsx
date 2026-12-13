import type { ReactNode } from 'react';
import { cookies } from 'next/headers';
import { STAFF_ACCESS_COOKIE, STAFF_REFRESH_COOKIE } from '../../lib/staff-session';
import { SideMenu, type MenuGroup } from '../side-menu';

const GROUPS: MenuGroup[] = [
  {
    title: 'التوظيف',
    links: [
      { href: '/employer', label: 'الوظايف', exact: true, icon: 'briefcase' },
      { href: '/employer/dashboard', label: 'المؤشرات', icon: 'chart' },
      { href: '/employer/talent-pool', label: 'بنك المواهب', icon: 'users' },
      { href: '/employer/employees', label: 'الموظفين الجداد', exact: true, icon: 'card' },
      { href: '/employer/employees/template', label: 'قالب الاستلام', icon: 'clipboard' },
      { href: '/employer/internships', label: 'التدريب المدفوع', icon: 'cap' },
      { href: '/employer/hire-results', label: 'نتايج التعيين', icon: 'award' },
      { href: '/employer/appeals', label: 'الاعتراضات', icon: 'chat' },
      { href: '/employer/hidden-jobs', label: 'وظايف مخفية', icon: 'eyeoff' },
    ],
  },
  {
    title: 'الشركة',
    links: [
      { href: '/employer/team', label: 'الفريق', icon: 'users' },
      { href: '/employer/verification', label: 'التوثيق', icon: 'shield' },
      { href: '/employer/subscription', label: 'الاشتراك', icon: 'wallet' },
      { href: '/employer/audit-log', label: 'سجل المراجعة', icon: 'clipboard' },
    ],
  },
];

// The company menu, shown only to a signed-in staff member (the sign-in page has none).
export default async function EmployerLayout({ children }: { children: ReactNode }) {
  const jar = await cookies();
  const signedIn = Boolean(jar.get(STAFF_ACCESS_COOKIE)?.value || jar.get(STAFF_REFRESH_COOKIE)?.value);
  if (!signedIn) return <>{children}</>;
  return (
    <SideMenu label="قايمة الشركة" tone="company" groups={GROUPS}>
      {children}
    </SideMenu>
  );
}
