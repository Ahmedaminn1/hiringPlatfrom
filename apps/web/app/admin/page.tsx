import Link from 'next/link';
import {
  getAdminAudit,
  getAdminCompanies,
  getAppeals,
  getCompanyLeads,
  getDeletions,
  getJobRuns,
  getReports,
  getReviewQueue,
} from '../../lib/admin';
import { loadForAdmin } from '../../lib/admin-page';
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
async function Card({ href, label, count, urgent }: { href: string; label: string; count: number | null; urgent?: boolean }) {
  const loc = await getLangAndT();
  return (
    <li>
      <Link href={href} className={urgent && count ? 'stat urgent' : 'stat'}>
        <span className="stat-number">{count === null ? '—' : numberLabel(count, loc)}</span>
        <span className="stat-label">{label}</span>
      </Link>
    </li>
  );
}

export default async function AdminHome() {
  const loc = await getLangAndT();
  const { t } = loc;
  const [jobs, reports, appeals, deletions, leads, companies, runs, audit] = await Promise.all([
    loadForAdmin(HERE, getReviewQueue),
    loadForAdmin(HERE, getReports),
    loadForAdmin(HERE, getAppeals),
    loadForAdmin(HERE, getDeletions),
    loadForAdmin(HERE, getCompanyLeads),
    loadForAdmin(HERE, getAdminCompanies),
    loadForAdmin(HERE, getJobRuns),
    loadForAdmin(HERE, (t) => getAdminAudit(t)),
  ]);
  const waiting = companies?.filter((c) => c.verification === 'pending').slice(0, 5) ?? [];
  const count = <T,>(list: T[] | null, keep: (x: T) => boolean = () => true) => (list ? list.filter(keep).length : null);

  return (
    <main>
      <h1>{t('نظرة عامة')}</h1>

      <h2>{t('مستني قرارك')}</h2>
      <ul className="stats" aria-label={t('مستني قرارك')}>
        <Card href="/admin/jobs" label={t('وظايف للمراجعة')} count={count(jobs)} />
        <Card
          href="/admin/companies/all?show=pending"
          label={t('شركات مستنية توثيق')}
          count={count(companies, (c) => c.verification === 'pending')}
        />
        <Card
          href="/admin/companies"
          label={t('طلبات شركات جديدة')}
          count={count(leads, (l) => l.status === 'new' || l.status === 'contacted')}
        />
        <Card href="/admin/reports" label={t('بلاغات مفتوحة')} count={count(reports, (r) => r.status !== 'decided')} urgent />
        <Card
          href="/admin/appeals"
          label={t('اعتراضات مفتوحة')}
          count={count(appeals, (a) => a.status === 'submitted' || a.status === 'in_review')}
        />
        <Card
          href="/admin/deletions"
          label={t('طلبات مسح بيانات')}
          count={count(deletions, (d) => d.status === 'open' || d.status === 'in_progress')}
        />
      </ul>

      {waiting.length > 0 ? (
        <section className="panel" aria-labelledby="to-verify">
          <h2 id="to-verify">{t('محتاجة تحقق قبل التفعيل')}</h2>
          <ul className="rows">
            {waiting.map((c) => (
              <li key={c.id} className="row-head">
                <div>
                  <h3>{c.name}</h3>
                  <p className="hint">{c.owner_name}</p>
                </div>
                <Link className="button secondary" href="/admin/companies/all?show=pending">
                  {t('راجع')}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {audit?.length ? (
        <section className="panel" aria-labelledby="last">
          <h2 id="last">{t('آخر العمليات')}</h2>
          <ul className="rows table">
            {audit.slice(0, 5).map((r) => (
              <li key={r.id}>
                <strong>{r.actor_kind === 'admin' ? r.actor_name : t('النظام')}</strong>
                <span>{t(auditActionLabel(r.action))}</span>
                <span className="hint">{dateTimeLabel(r.at, loc)}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <h2>{t('المنصة')}</h2>
      <ul className="stats" aria-label={t('المنصة')}>
        <Card href="/admin/companies/all" label={t('الشركات')} count={count(companies)} />
        <Card
          href="/admin/companies/all?show=verified"
          label={t('شركات موثّقة')}
          count={count(companies, (c) => c.verification === 'verified')}
        />
        <Card href="/admin/runs" label={t('مهام فشلت (آخر 50)')} count={count(runs, (r) => r.ok === false)} urgent />
      </ul>
    </main>
  );
}
