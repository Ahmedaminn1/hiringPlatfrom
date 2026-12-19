import Link from 'next/link';
import { getLangAndT } from '../../lib/i18n/server';

const TABS = [
  { id: 'applications', href: '/me/applications', label: 'طلباتي' },
  { id: 'interviews', href: '/me/interviews', label: 'المقابلات' },
  { id: 'offers', href: '/me/offers', label: 'العروض' },
  { id: 'saved', href: '/me/saved', label: 'المحفوظات' },
] as const;

/** The candidate's own lists, one row: applications, interviews, offers, saved jobs. */
export async function InboxNav({ current }: { current: (typeof TABS)[number]['id'] }) {
  const { t } = await getLangAndT();
  return (
    <nav aria-label={t('أقسام حسابي')} className="flex flex-wrap gap-x-gutter-lg border-b border-light-outline-variant">
      {TABS.map((x) => (
        <Link
          key={x.id}
          href={x.href}
          aria-current={x.id === current ? 'page' : undefined}
          className={`inline-flex items-center min-h-[44px] px-1 border-b-2 font-label text-label-lg ${x.id === current ? 'border-light-primary text-light-primary' : 'border-transparent text-light-on-surface-variant hover:text-light-primary'}`}
        >
          {t(x.label)}
        </Link>
      ))}
    </nav>
  );
}
