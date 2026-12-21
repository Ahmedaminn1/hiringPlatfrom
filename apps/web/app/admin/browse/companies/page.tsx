import Link from 'next/link';
import { getAdminCompanies } from '../../../../lib/admin';
import { loadForAdmin } from '../../../../lib/admin-page';
import { numberLabel, VERIFICATION_LABELS } from '../../../../lib/labels';
import { getLangAndT } from '../../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('الشركات — وظفني'), robots: { index: false, follow: false } };
}

const HERE = '/admin/browse/companies';

export default async function BrowseCompanies({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const sp = await searchParams;
  const all = await loadForAdmin(HERE, getAdminCompanies);
  const q = typeof sp.q === 'string' ? sp.q.trim().toLowerCase() : '';
  const show = sp.show === 'verified' || sp.show === 'unverified' ? sp.show : undefined;
  const companies = all?.filter(
    (c) =>
      (!show || (show === 'verified') === (c.verification === 'verified')) &&
      (!q || `${c.name} ${c.owner_email ?? ''} ${c.owner_name ?? ''}`.toLowerCase().includes(q)),
  );
  const tab = (href: string, label: string, on: boolean) => (
    <Link href={href} aria-current={on ? 'page' : undefined}>
      {label}
    </Link>
  );
  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <header className="flex flex-wrap items-end justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-light-on-surface">{t('الشركات')}</h1>
          {companies ? (
            <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
              {t('{n} شركة', { n: numberLabel(companies.length, loc) })}
            </p>
          ) : null}
        </div>
        <form action={HERE} method="get" className="flex items-center gap-gutter-sm" role="search">
          <label htmlFor="q" className="sr-only">
            {t('دوّر باسم الشركة أو صاحبها')}
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            maxLength={100}
            autoComplete="off"
            placeholder={t('دوّر باسم الشركة أو صاحبها')}
            className="min-w-[14rem] rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2"
          />
          {show ? <input type="hidden" name="show" value={show} /> : null}
          <button type="submit" className="button secondary">
            {t('بحث')}
          </button>
        </form>
      </header>
      <nav className="filters" aria-label={t('حالة التوثيق')}>
        {tab(HERE, t('الكل'), !show)}
        {tab(`${HERE}?show=verified`, t('موثّقة'), show === 'verified')}
        {tab(`${HERE}?show=unverified`, t('غير موثّقة'), show === 'unverified')}
      </nav>
      {!companies ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمّل الشركات دلوقتي. جرّب تاني.')}
        </p>
      ) : companies.length === 0 ? (
        <p className="font-body text-body-md text-light-on-surface-variant">
          {q || show ? t('مفيش شركات بالبحث ده.') : t('لسه مفيش شركات.')}
        </p>
      ) : (
        <ul className="divide-y divide-light-outline-variant border-y border-light-outline-variant">
          {companies.map((c) => (
            <li key={c.id} className="flex flex-wrap items-baseline justify-between gap-gutter-sm py-gutter-sm">
              <div className="flex flex-col">
                <Link href={`/admin/companies/${c.id}`} className="font-title text-title-md text-light-primary hover:underline">
                  {c.name}
                </Link>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {t(VERIFICATION_LABELS[c.verification] ?? c.verification)}
                  {c.status === 'suspended' ? ` · ${t('موقوفة')}` : ''}
                </span>
              </div>
              <span className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                {t('{n} وظيفة', { n: numberLabel(c.jobs_count, loc) })} · {t('{n} متقدم', { n: numberLabel(c.applicants_count, loc) })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
