import Link from 'next/link';
import { getAdminAudit, getAdminCompanies, getAppeals, getCompanyLeads, getDeletions, getJobRuns, getReports } from '../../lib/admin';
import { loadForAdmin } from '../../lib/admin-page';
import { adminMe, can } from '../../lib/admin-me';
import type { Result } from '../../lib/candidate';
import { getCvLeads } from '../../lib/cv-leads';
import { auditActionLabel } from '../../lib/audit-labels';
import { dateTimeLabel, numberLabel } from '../../lib/labels';
import { getLangAndT } from '../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('نظرة عامة — وظفني'), robots: { index: false, follow: false } };
}

const HERE = '/admin';

/** A number to act on. null: its list could not be loaded, which is not the same as zero. */
async function Card({ href, label, count, tone }: { href: string; label: string; count: number | null; tone: string }) {
  const loc = await getLangAndT();
  const { t } = loc;
  return (
    <li>
      <Link href={href} className="tile" data-tone={tone} data-empty={count ? undefined : ''}>
        <span>{label}</span>
        <span className="tile-n">{count === null ? '—' : numberLabel(count, loc)}</span>
        {count === 0 ? <span>{t('مفيش حاجة مستنية')}</span> : null}
      </Link>
    </li>
  );
}

export default async function AdminHome() {
  const loc = await getLangAndT();
  const { t } = loc;
  const me = await adminMe();
  // Each block is asked for, and drawn, only when the account may open its page.
  const see = {
    reports: can(me, 'reports.view'),
    appeals: can(me, 'appeals.view'),
    deletions: can(me, 'deletions.view'),
    leads: can(me, 'companies.manage'),
    companies: can(me, 'verification.view'),
    runs: can(me, 'runs.view'),
    audit: can(me, 'audit.view'),
    cvs: can(me, 'cvs.view'),
  };
  const load = <T,>(may: boolean, ask: (token: string) => Promise<Result<T>>) => (may ? loadForAdmin(HERE, ask) : Promise.resolve(null));
  const [reports, appeals, deletions, leads, companies, runs, audit, cvs] = await Promise.all([
    load(see.reports, getReports),
    load(see.appeals, getAppeals),
    load(see.deletions, getDeletions),
    load(see.leads, getCompanyLeads),
    load(see.companies, getAdminCompanies),
    load(see.runs, getJobRuns),
    load(see.audit, (t) => getAdminAudit(t)),
    load(see.cvs, (t) => getCvLeads({ limit: '1' }, t)),
  ]);
  const waiting = companies?.filter((c) => c.verification === 'pending').slice(0, 5) ?? [];
  const count = <T,>(list: T[] | null, keep: (x: T) => boolean = () => true) => (list ? list.filter(keep).length : null);

  return (
    <main id="admin-overview" className="stitch">
      <div className="p-4 sm:p-gutter-xl max-w-6xl w-full mx-auto flex flex-col gap-gutter-xl">
        <header className="area-band">
          <h1 className="font-headline text-headline-lg text-light-on-surface">{t('نظرة عامة')}</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">{t('بلاغات الوظايف والشركات الجديدة اللي مستنية قرار')}</p>
        </header>
        {see.companies || see.leads || see.cvs || see.reports || see.appeals || see.deletions ? (
          <section className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">{t('مستني قرارك')}</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md" aria-label={t('مستني قرارك')}>
              {see.companies ? (
                <Card
                  tone="steel"
                  href="/admin/companies/all?show=pending"
                  label={t('شركات مستنية توثيق')}
                  count={count(companies, (c) => c.verification === 'pending')}
                />
              ) : null}
              {see.leads ? (
                <Card
                  tone="teal"
                  href="/admin/companies"
                  label={t('طلبات شركات جديدة')}
                  count={count(leads, (l) => l.status === 'new' || l.status === 'contacted')}
                />
              ) : null}
              {see.cvs ? <Card tone="plum" href="/admin/cvs?status=new" label={t('CV جديد')} count={cvs ? cvs.new_total : null} /> : null}
              {see.reports ? (
                <Card tone="red" href="/admin/reports" label={t('بلاغات مفتوحة')} count={count(reports, (r) => r.status !== 'decided')} />
              ) : null}
              {see.appeals ? (
                <Card
                  tone="copper"
                  href="/admin/appeals"
                  label={t('اعتراضات مفتوحة')}
                  count={count(appeals, (a) => a.status === 'submitted' || a.status === 'in_review')}
                />
              ) : null}
              {see.deletions ? (
                <Card
                  tone="olive"
                  href="/admin/deletions"
                  label={t('طلبات مسح بيانات')}
                  count={count(deletions, (d) => d.status === 'open' || d.status === 'in_progress')}
                />
              ) : null}
            </ul>
          </section>
        ) : null}
        {waiting.length > 0 ? (
          <section className="flex flex-col gap-gutter-md" aria-labelledby="to-verify">
            <h2 id="to-verify" className="font-headline text-headline-md text-light-on-surface">
              {t('محتاجة تحقق قبل التفعيل')}
            </h2>
            <div className="w-full overflow-x-auto rounded-lg border border-light-outline-variant bg-light-surface-container-lowest">
              <table className="w-full text-right border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th scope="col" className="px-gutter-lg py-3.5 text-light-on-surface-variant font-label text-label-md">
                      {t('الشركة')}
                    </th>
                    <th scope="col" className="px-gutter-lg py-3.5 text-light-on-surface-variant font-label text-label-md">
                      {t('القرار')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {waiting.map((c) => (
                    <tr key={c.id}>
                      <td className="px-gutter-lg py-4 font-title text-title-md text-light-on-surface">
                        {c.name}
                        <span dir="auto" className="block font-body text-body-md text-light-on-surface-variant">
                          {c.owner_name}
                        </span>
                      </td>
                      <td className="px-gutter-lg py-4">
                        <Link
                          href="/admin/companies/all?show=pending"
                          className="inline-flex items-center min-h-[44px] px-4 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm"
                        >
                          {t('راجع')}
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}
        {audit?.length ? (
          <section className="flex flex-col gap-gutter-md" aria-labelledby="last">
            <h2 id="last" className="font-headline text-headline-md text-light-on-surface">
              {t('آخر العمليات')}
            </h2>
            <ul className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest divide-y divide-light-outline-variant">
              {audit.slice(0, 5).map((r) => (
                <li
                  key={r.id}
                  className="px-gutter-lg py-3.5 flex flex-wrap items-center justify-between gap-gutter-sm font-body text-body-md"
                >
                  <strong className="font-title text-title-md text-light-on-surface">
                    {r.actor_kind === 'admin' ? r.actor_name : t('النظام')}
                  </strong>
                  <span className="text-light-on-surface-variant">{t(auditActionLabel(r.action))}</span>
                  <span className="font-label text-label-sm text-light-on-surface-variant">{dateTimeLabel(r.at, loc)}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {see.companies || see.runs ? (
          <section className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">{t('المنصة')}</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md" aria-label={t('المنصة')}>
              {see.companies ? <Card tone="teal" href="/admin/companies/all" label={t('الشركات')} count={count(companies)} /> : null}
              {see.companies ? (
                <Card
                  tone="olive"
                  href="/admin/companies/all?show=verified"
                  label={t('شركات موثقة')}
                  count={count(companies, (c) => c.verification === 'verified')}
                />
              ) : null}
              {see.runs ? (
                <Card tone="red" href="/admin/runs" label={t('مهام فشلت (آخر 50)')} count={count(runs, (r) => r.ok === false)} />
              ) : null}
            </ul>
          </section>
        ) : null}
      </div>
    </main>
  );
}
