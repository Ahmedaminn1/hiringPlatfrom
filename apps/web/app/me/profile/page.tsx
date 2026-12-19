import Link from 'next/link';
import { Icon } from '../../icons';
import { ApiError } from '../../../lib/api';
import { unwrapForPage } from '../../../lib/candidate';
import { FACT_STATUS, FACT_TYPES, JOB_SEARCH, numberLabel } from '../../../lib/labels';
import { listMyOffers, type MyOffer } from '../../../lib/post-hire';
import { getMyCv } from '../../../lib/cv';
import { getMyPhoto } from '../../../lib/photo';
import { listMyAbsences, listMyInterviews, type MyAbsence, type MyInterview } from '../../../lib/links';
import { getProfile, type Fact } from '../../../lib/profile';
import { requireAccessToken } from '../../../lib/session';
import { ProfileSections } from './view-sections';
import { factAction } from './actions';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('ملفي — وظفني') };
}

const HERE = '/me/profile';

const text = (f: Fact) =>
  Object.values(f.value)
    .filter((v) => typeof v === 'string' || typeof v === 'number')
    .join(' — ');

async function load(token: string) {
  try {
    return unwrapForPage(await getProfile(token), HERE);
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    return null;
  }
}

export default async function MyProfile({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const sp = await searchParams;
  const token = await requireAccessToken(HERE);
  const profile = await load(token);
  // Skills, education and experience have their own sections; anything still waiting for a confirmation stays here.
  const about = (profile?.facts ?? []).filter(
    (f) => f.status === 'extracted' || !['experience', 'skill', 'education'].includes(f.fact_type),
  );
  const cv = await getMyCv(token).catch(() => null);
  const photo = await getMyPhoto(token).catch(() => null);
  const hasPhoto = photo?.ok ? photo.data.has_photo : false;
  // Offers the companies sent to this candidate. A failed load only hides the section.
  const offersResult = await listMyOffers(token).catch(() => null);
  const offers: MyOffer[] = offersResult?.ok ? offersResult.data : [];
  const interviewsResult = await listMyInterviews(token).catch(() => null);
  const interviews: MyInterview[] = interviewsResult?.ok ? interviewsResult.data : [];
  const openInterviews = interviews.filter(
    (i) => i.open && (i.status === 'proposed' || i.status === 'reschedule_requested' || i.status === 'confirmed'),
  );
  const absencesResult = await listMyAbsences(token).catch(() => null);
  const absences: MyAbsence[] = absencesResult?.ok ? absencesResult.data : [];
  const openAbsences = absences.filter((a) => a.open);
  // What is still missing from the profile strength: the same five fields and one confirmed work experience the API counts.
  const missing = profile
    ? [
        !profile.full_name ? t('الاسم') : null,
        !profile.city ? t('المدينة') : null,
        !profile.area ? t('المنطقة') : null,
        !profile.job_search_status ? t('حالة البحث عن شغل') : null,
        !profile.email ? t('الإيميل') : null,
      ].filter((v): v is string => v !== null)
    : [];
  const needsConfirmedFact = profile
    ? !profile.facts.some(
        (f) => f.fact_type === 'experience' && ['candidate_confirmed', 'candidate_corrected', 'verified'].includes(f.status),
      )
    : false;
  const openOffers = offers.filter((o) => o.status === 'sent');
  return (
    <main className="wide">
      <h1>{t('ملفي')}</h1>
      {sp.problem ? (
        <p className="error" role="alert">
          {t('مقدرناش ننفّذ الخطوة. جرّب تاني.')}
        </p>
      ) : null}
      {!profile ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمّل ملفك دلوقتي. جرّب تاني.')}
        </p>
      ) : (
        <div className="split">
          <div className="split-side">
            <section className="panel">
              <div className="meter-head">
                <h2>{t('قوة البروفايل')}</h2>
                <strong>{numberLabel(profile.completeness_pct, loc)}%</strong>
              </div>
              <progress value={profile.completeness_pct} max={100} aria-label={t('اكتمال الملف')} />
              {missing.length > 0 || needsConfirmedFact ? (
                <>
                  <p>{t('الناقص في ملفك:')}</p>
                  <ul className="missing-list">
                    {missing.map((m) => (
                      <li key={m}>{m}</li>
                    ))}
                    {needsConfirmedFact ? <li>{t('خبرة عملية واحدة على الأقل')}</li> : null}
                  </ul>
                  <Link className="button" href={missing.length > 0 ? '/me/profile/edit?tab=general' : '/me/profile/edit?tab=experience'}>
                    {t('كمّل بياناتك')}
                  </Link>
                </>
              ) : (
                <p className="hint">{t('ملفك مكتمل. تمام كده.')}</p>
              )}
              <p className="hint">
                {t('رقمك:')} <span dir="ltr">{profile.phone_e164}</span>
              </p>
            </section>
            <section className="panel cv-card">
              <h2>{t('الـ CV بتاعك')}</h2>
              <p className="hint">{t('اعمل CV جاهز من بيانات ملفك ونزّله PDF.')}</p>
              <Link className="button" href="/me/cv">
                {t('اعمل CV من بياناتك')}
              </Link>
            </section>
          </div>
          <div className="split-main">
            <section className="panel profile-head" id="basic-details" aria-label={t('ملفي')}>
              {hasPhoto ? (
                <img className="avatar profile-avatar has-photo" src="/me/photo/file" alt="" width={84} height={84} />
              ) : (
                <span className="avatar profile-avatar" aria-hidden="true">
                  {profile.full_name.trim().charAt(0)}
                </span>
              )}
              <div className="profile-head-text">
                <h2>{profile.full_name}</h2>
                <p className="hint">{[profile.area, profile.city].filter(Boolean).join('، ') || t('لسه مضفتش مدينتك')}</p>
                {profile.job_search_status && JOB_SEARCH[profile.job_search_status] ? (
                  <span className="status-chip">{t(JOB_SEARCH[profile.job_search_status] as string)}</span>
                ) : null}
              </div>
              <Link className="profile-edit" href="/me/profile/edit?tab=general" aria-label={t('عدّل بياناتك')}>
                <Icon name="sliders" />
                <span>{t('عدّل')}</span>
              </Link>
              <details className="contact-info" open>
                <summary>
                  {t('بيانات التواصل')}
                  <span className="status-chip muted">{t('الشركات اللي بتقدّم عليها بس بتشوفها')}</span>
                </summary>
                <dl className="kv">
                  <dt>{t('الموبايل')}</dt>
                  <dd dir="ltr">{profile.phone_e164}</dd>
                  <dt>{t('الإيميل')}</dt>
                  <dd dir="ltr">{profile.email ?? '—'}</dd>
                  <dt>{t('السيرة الذاتية (CV)')}</dt>
                  <dd>
                    <bdi className="kv-value">{cv?.ok && cv.data.has_cv ? (cv.data.file_name ?? t('مرفوعة')) : t('لسه ما رفعتش.')}</bdi>
                    <Link className="kv-action" href="/me/profile/edit?tab=cv">
                      {cv?.ok && cv.data.has_cv ? t('استبدلها') : t('ارفعها')}
                    </Link>
                  </dd>
                </dl>
                <h3 className="kv-title">{t('معلومات عامة')}</h3>
                <dl className="kv">
                  <dt>{t('المدينة')}</dt>
                  <dd>{profile.city ?? '—'}</dd>
                  <dt>{t('المنطقة')}</dt>
                  <dd>{profile.area ?? '—'}</dd>
                  <dt>{t('حالة البحث عن شغل')}</dt>
                  <dd>
                    {profile.job_search_status && JOB_SEARCH[profile.job_search_status]
                      ? t(JOB_SEARCH[profile.job_search_status] as string)
                      : '—'}
                  </dd>
                </dl>
              </details>
            </section>
            {openOffers.length + openInterviews.length + openAbsences.length > 0 ? (
              <div className="inbox-banner">
                <span>{t('مستنيّك ردّك:')}</span>
                <Link href="/me/offers">{t('افتح عروضي ومقابلاتي ←')}</Link>
              </div>
            ) : null}
            {profile.needs_refresh ? <p className="notice">{t('بياناتك بقالها أكتر من 6 شهور. راجعها واحفظها.')}</p> : null}
            <ProfileSections facts={profile.facts} />
            <section className="panel" id="about-you">
              <h2>{t('معلومات عنك')}</h2>
              {about.length === 0 ? (
                <p className="hint">{t('لسه مفيش معلومات متسجلة.')}</p>
              ) : (
                <ul className="rows">
                  {about.map((f) => (
                    <li key={f.id}>
                      <h3>{t(FACT_TYPES[f.fact_type] ?? f.fact_type)}</h3>
                      <p>{text(f)}</p>
                      <p className="hint">{t(FACT_STATUS[f.status] ?? f.status)}</p>
                      <form action={factAction} className="inline-form">
                        <input type="hidden" name="id" value={f.id} />
                        {f.status === 'extracted' ? (
                          <button className="button" type="submit" name="action" value="confirm">
                            {t('صح')}
                          </button>
                        ) : null}
                        <button className="button secondary" type="submit" name="action" value="delete">
                          {t('امسحها')}
                        </button>
                      </form>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}
    </main>
  );
}
