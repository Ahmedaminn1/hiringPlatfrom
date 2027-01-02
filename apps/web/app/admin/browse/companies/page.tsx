import Link from 'next/link';
import { getAdminCompanies } from '../../../../lib/admin';
import { loadForAdmin } from '../../../../lib/admin-page';
import { adminMe, can } from '../../../../lib/admin-me';
import { numberLabel, SUBSCRIPTION_LABELS, VERIFICATION_LABELS } from '../../../../lib/labels';
import { getLangAndT } from '../../../../lib/i18n/server';
import { Figure, HEAD, ROW } from '../ui';
import { Chip, verificationTone } from '../../../status-chip';
import { Outcome } from '../../outcome';
import { ListedButton } from '../listed-button';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('الشركات — وظفني'), robots: { index: false, follow: false } };
}

const HERE = '/admin/browse/companies';
const COLS = 'adm-c-companies';

export default async function BrowseCompanies({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const sp = await searchParams;
  const all = await loadForAdmin(HERE, getAdminCompanies);
  const hides = can(await adminMe(), 'companies.manage');
  const q = typeof sp.q === 'string' ? sp.q.trim().toLowerCase() : '';
  const show = sp.show === 'verified' || sp.show === 'unverified' || sp.show === 'hidden' ? sp.show : undefined;
  const hidden = show === 'hidden';
  const companies = all?.filter(
    (c) =>
      Boolean(c.hidden) === hidden &&
      (!show || hidden || (show === 'verified') === (c.verification === 'verified')) &&
      (!q || `${c.name} ${c.owner_email ?? ''} ${c.owner_name ?? ''}`.toLowerCase().includes(q)),
  );
  const tab = (href: string, label: string, on: boolean) => (
    <Link href={href} aria-current={on ? 'page' : undefined}>
      {label}
    </Link>
  );
  return (
    <main className="stitch adm-page">
      <header className="adm-stack area-band">
        <h1 className="font-headline text-headline-lg text-light-on-surface">{t('الشركات')}</h1>
        {companies ? (
          <p className="font-body text-body-md text-light-on-surface-variant">{t('{n} شركة', { n: numberLabel(companies.length, loc) })}</p>
        ) : null}
      </header>
      <Outcome sp={sp} done={sp.done === 'back' ? t('الشركة رجعت للقايمة.') : t('الشركة اتشالت من القايمة، ومفيش حاجة اتمسحت.')} />
      <div className="adm-toolbar">
        <nav className="filters" aria-label={t('حالة التوثيق')}>
          {tab(HERE, t('الكل'), !show)}
          {tab(`${HERE}?show=verified`, t('موثقة'), show === 'verified')}
          {tab(`${HERE}?show=unverified`, t('غير موثقة'), show === 'unverified')}
          {tab(`${HERE}?show=hidden`, t('المحذوفة'), hidden)}
        </nav>
        <form action={HERE} method="get" className="adm-search" role="search">
          <label htmlFor="q" className="sr-only">
            {t('دور باسم الشركة أو صاحبها')}
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            maxLength={100}
            autoComplete="off"
            placeholder={t('دور باسم الشركة أو صاحبها')}
          />
          {show ? <input type="hidden" name="show" value={show} /> : null}
          <button type="submit" className="button secondary">
            {t('بحث')}
          </button>
        </form>
      </div>
      {!companies ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمل الشركات دلوقتي. جرب تاني.')}
        </p>
      ) : companies.length === 0 ? (
        <p className="font-body text-body-md text-light-on-surface-variant">
          {hidden && !q ? t('مفيش شركات محذوفة.') : q || show ? t('مفيش شركات بالبحث ده.') : t('لسه مفيش شركات.')}
        </p>
      ) : (
        <div>
          <div className={`${HEAD} ${COLS}`} aria-hidden="true">
            <span>{t('الشركة')}</span>
            <span>{t('التوثيق')}</span>
            <span>{t('الوظايف')}</span>
            <span>{t('المتقدمين')}</span>
            <span>{t('الاشتراك')}</span>
            <span />
          </div>
          <ul>
            {companies.map((c) => (
              <li key={c.id} className={`${ROW} ${COLS}`}>
                <div className="adm-stack">
                  <Link href={`/admin/companies/${c.id}`} className="font-title text-title-md adm-link">
                    <bdi>{c.name}</bdi>
                  </Link>
                  {c.owner_name ? (
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      <bdi>{c.owner_name}</bdi>
                    </span>
                  ) : null}
                </div>
                <div className="adm-chips">
                  <Chip tone={verificationTone(c.verification)}>{t(VERIFICATION_LABELS[c.verification] ?? c.verification)}</Chip>
                  {c.status === 'suspended' ? <Chip tone="bad">{t('موقوفة')}</Chip> : null}
                </div>
                <Figure label={t('الوظايف')} value={numberLabel(c.jobs_count ?? 0, loc)} />
                <Figure label={t('المتقدمين')} value={numberLabel(c.applicants_count ?? 0, loc)} />
                <span className="font-body text-body-md text-light-on-surface-variant">
                  {c.subscription_status ? t(SUBSCRIPTION_LABELS[c.subscription_status] ?? c.subscription_status) : t('مفيش اشتراك')}
                </span>
                {hides ? (
                  <ListedButton
                    kind="companies"
                    id={c.id}
                    hidden={hidden}
                    label={t(hidden ? 'رجّع {name}' : 'امسح {name}', { name: c.name })}
                  />
                ) : (
                  <span />
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </main>
  );
}
