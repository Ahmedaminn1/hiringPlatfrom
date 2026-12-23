import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icon } from '../../../../icons';
import { getApplicantProfile } from '../../../../../lib/admin';
import { loadForAdmin } from '../../../../../lib/admin-page';
import { appStatusLabel, dateLabel, JOB_SEARCH, numberLabel } from '../../../../../lib/labels';
import { getLangAndT } from '../../../../../lib/i18n/server';
import { Chip, Figures, HEAD, ROW, applicationTone } from '../../ui';
import { ProfileFacts } from '../../../../employer/applications/[id]/profile-facts';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('بروفايل متقدم — وظفني'), robots: { index: false, follow: false } };
}

const COLS = 'adm-c-apps';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function ApplicantProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const data = await loadForAdmin(`/admin/browse/applicants/${id}`, (tk) => getApplicantProfile(id, tk));
  return (
    <main className="stitch adm-page">
      <p>
        <Link href="/admin/browse/applicants" className="font-label text-label-lg adm-link">
          {t('كل المتقدمين')}
        </Link>
      </p>
      {!data ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمل البروفايل دلوقتي. جرب تاني.')}
        </p>
      ) : (
        <>
          <header className="adm-stack" style={{ gap: '1rem' }}>
            <div className="adm-person">
              <div className="adm-stack">
                <h1 className="font-headline text-headline-lg text-light-on-surface">{data.candidate.full_name}</h1>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {[data.candidate.city, data.candidate.job_search_status ? t(JOB_SEARCH[data.candidate.job_search_status] ?? '') : '']
                    .filter(Boolean)
                    .join(' — ')}
                </p>
              </div>
              {data.contact && (
                <ul className="adm-contact">
                  <li>
                    <Icon name="phone" />
                    <span>
                      <small>{t('رقم الموبايل')}</small>
                      <a dir="ltr" href={`tel:${data.contact.phone_e164}`}>
                        {data.contact.phone_e164}
                      </a>
                    </span>
                  </li>
                  <li>
                    <Icon name="mail" />
                    <span>
                      <small>{t('الإيميل')}</small>
                      {data.contact.email ? (
                        <a dir="ltr" href={`mailto:${data.contact.email}`}>
                          {data.contact.email}
                        </a>
                      ) : (
                        <em>{t('ما كتبش إيميل')}</em>
                      )}
                    </span>
                  </li>
                </ul>
              )}
            </div>
            <Figures
              items={[
                { label: t('وظيفة قدم عليها'), value: numberLabel(data.applications.length, loc) },
                {
                  label: t('في القايمة المختصرة أو أبعد'),
                  value: numberLabel(data.applications.filter((a) => applicationTone(a.status) === 'good').length, loc),
                },
              ]}
            />
          </header>

          <section aria-labelledby="apps-h" className="adm-section">
            <h2 id="apps-h" className="font-title text-title-lg text-light-on-surface">
              {t('الوظايف اللي قدم عليها')}
            </h2>
            <div>
              <div className={`${HEAD} ${COLS}`} aria-hidden="true">
                <span>{t('الوظيفة')}</span>
                <span>{t('الحالة')}</span>
                <span>{t('تاريخ التقديم')}</span>
              </div>
              <ul>
                {data.applications.map((a) => (
                  <li key={a.id} className={`${ROW} ${COLS}`}>
                    <span className="adm-stack">
                      <strong dir="auto" className="font-label text-label-lg text-light-on-surface">
                        {a.job_title}
                      </strong>
                      <Link
                        dir="auto"
                        href={`/admin/companies/${a.company_id}/jobs/${a.job_id}`}
                        className="font-body text-body-sm adm-link"
                      >
                        {a.company_name}
                      </Link>
                    </span>
                    <span>
                      <Chip tone={applicationTone(a.status)}>{t(appStatusLabel(a.status))}</Chip>
                    </span>
                    <span className="font-body text-body-md text-light-on-surface-variant">{dateLabel(a.submitted_at, loc)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section aria-labelledby="profile-h" className="adm-section">
            <h2 id="profile-h" className="font-title text-title-lg text-light-on-surface">
              {t('البروفايل')}
            </h2>
            <ProfileFacts facts={data.facts} />
          </section>
        </>
      )}
    </main>
  );
}
