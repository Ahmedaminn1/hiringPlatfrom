import { OwnText } from '../../own-text';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCompanyLeads, type CompanyLead } from '../../../lib/admin';
import { requireAdminToken } from '../../../lib/admin-session';
import { ApiError } from '../../../lib/api';
import { dateLabel } from '../../../lib/labels';
import { CompanyForm } from './company-form';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('الشركات — وظفني'), robots: { index: false, follow: false } };
}

const HERE = '/admin/companies';

export default async function AdminCompanies({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const sp = await searchParams;
  const token = await requireAdminToken(HERE);
  let leads: CompanyLead[] | null = null;
  try {
    const r = await getCompanyLeads(token);
    if (r.ok) leads = r.data;
    else if (r.problem.status === 401) redirect(`/admin/session/refresh?next=${encodeURIComponent(HERE)}`);
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
  }
  const open = leads?.filter((l) => l.status === 'new' || l.status === 'contacted') ?? [];
  // Only the lead's id travels in the address; its name and email are read again here.
  const lead = open.find((l) => l.id === sp.lead);

  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <h1 className="area-band font-headline text-headline-lg text-light-on-surface">{t('شركة جديدة')}</h1>
      <CompanyForm
        key={lead?.id ?? 'new'}
        prefill={lead ? { lead_id: lead.id, name: lead.company_name, owner_name: lead.contact_name, owner_email: lead.email ?? '' } : {}}
      />
      <h2 className="font-title text-title-lg text-light-on-surface">{t('طلبات الشركات')}</h2>
      {!leads ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمل الطلبات دلوقتي. حدث الصفحة وجرب تاني.')}
        </p>
      ) : open.length === 0 ? (
        <p className="font-body text-body-md text-light-on-surface-variant">{t('مفيش طلبات مستنية.')}</p>
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md" aria-label={t('طلبات الشركات')}>
          {open.map((l) => (
            <li
              key={l.id}
              className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
            >
              <h3 dir="auto" className="font-title text-title-md text-light-on-surface">
                {l.company_name}
              </h3>
              <p>
                <bdi>{l.contact_name}</bdi> — <span dir="ltr">{l.phone}</span>
              </p>
              {l.email ? (
                <p>
                  <bdi dir="ltr">{l.email}</bdi>
                </p>
              ) : null}
              <p>{l.need}</p>
              {l.industry || l.city || l.founded_year ? (
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {[l.industry, l.city, l.founded_year ? t('بدأت {y}', { y: String(l.founded_year) }) : null].filter(Boolean).join(' • ')}
                </p>
              ) : null}
              {l.website ? (
                <p className="font-body text-body-md">
                  <bdi dir="ltr">{l.website}</bdi>
                </p>
              ) : null}
              {l.about ? <OwnText text={l.about} className="font-body text-body-md text-light-on-surface-variant" /> : null}
              <p className="font-body text-body-md text-light-on-surface-variant">{dateLabel(l.created_at, loc)}</p>
              <Link className="button secondary" href={`${HERE}?lead=${encodeURIComponent(l.id)}`}>
                {t('املا النموذج من الطلب ده')}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
