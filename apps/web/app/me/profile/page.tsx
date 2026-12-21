import { isProject } from '../../../lib/profile-projects';
import Link from 'next/link';
import { MIcon } from '../../material-icons';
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
    (f) => f.status === 'extracted' || (!['experience', 'skill', 'education'].includes(f.fact_type) && !isProject(f)),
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
  const card = 'rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md';
  const row = 'flex items-center justify-between gap-2 text-body-md';
  const jobStatus =
    profile?.job_search_status && JOB_SEARCH[profile.job_search_status] ? t(JOB_SEARCH[profile.job_search_status] as string) : null;
  const cvName = cv?.ok && cv.data.has_cv ? (cv.data.file_name ?? t('مرفوعة')) : null;
  return (
    <main id="profile" className="stitch flex-1 max-w-6xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-lg">
      <h1 className="font-headline text-headline-lg text-light-on-surface">{t('ملفي')}</h1>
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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-start">
          <div className="lg:col-span-2 flex flex-col gap-gutter-lg">
            <section className={card} id="basic-details" aria-label={t('ملفي')}>
              <div className="flex items-start justify-between gap-gutter-md">
                <div className="flex items-center gap-gutter-md">
                  {hasPhoto ? (
                    <img className="w-16 h-16 rounded-full object-cover shrink-0" src="/me/photo/file" alt="" width={64} height={64} />
                  ) : (
                    <span
                      className="w-16 h-16 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-headline-md shrink-0"
                      aria-hidden="true"
                    >
                      {profile.full_name.trim().charAt(0)}
                    </span>
                  )}
                  <div>
                    <h2 className="font-headline text-headline-md text-light-on-surface">{profile.full_name}</h2>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {[profile.area, profile.city].filter(Boolean).join('، ') || t('لسه مضفتش مدينتك')}
                    </p>
                    {jobStatus ? (
                      <span className="inline-block mt-1.5 px-3 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                        {jobStatus}
                      </span>
                    ) : null}
                  </div>
                </div>
                <Link
                  href="/me/profile/edit?tab=general"
                  aria-label={t('عدّل بياناتك')}
                  className="inline-flex items-center gap-1 min-h-[44px] px-2 font-label text-label-md text-light-primary hover:underline"
                >
                  <MIcon name="edit" size={16} />
                  {t('عدّل')}
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg pt-gutter-md border-t border-light-outline-variant">
                <div className="flex flex-col gap-2">
                  <h3 className="font-title text-title-md text-light-on-surface">{t('بيانات التواصل')}</h3>
                  <p className="text-label-sm text-light-on-surface-variant">{t('الشركات اللي بتقدّم عليها بس بتشوفها')}</p>
                  <div className={row}>
                    <span className="text-light-on-surface-variant">{t('الموبايل')}</span>
                    <span className="text-light-on-surface tabular-nums" dir="ltr">
                      {profile.phone_e164}
                    </span>
                  </div>
                  <div className={row}>
                    <span className="text-light-on-surface-variant">{t('الإيميل')}</span>
                    <span className="text-light-on-surface" dir="ltr">
                      {profile.email ?? '—'}
                    </span>
                  </div>
                  <div className={row}>
                    <span className="text-light-on-surface-variant">{t('السيرة الذاتية (CV)')}</span>
                    <span className="flex items-center gap-2 min-w-0">
                      <bdi className="text-light-on-surface truncate max-w-[140px]">{cvName ?? t('لسه ما رفعتش.')}</bdi>
                      <Link
                        className="inline-flex items-center min-h-[44px] font-label text-label-sm text-light-primary hover:underline"
                        href="/me/profile/edit?tab=cv"
                      >
                        {cvName ? t('استبدلها') : t('ارفعها')}
                      </Link>
                    </span>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="font-title text-title-md text-light-on-surface">{t('معلومات عامة')}</h3>
                  <div className={row}>
                    <span className="text-light-on-surface-variant">{t('المدينة')}</span>
                    <span className="text-light-on-surface">{profile.city ?? '—'}</span>
                  </div>
                  <div className={row}>
                    <span className="text-light-on-surface-variant">{t('المنطقة')}</span>
                    <span className="text-light-on-surface">{profile.area ?? '—'}</span>
                  </div>
                  <div className={row}>
                    <span className="text-light-on-surface-variant">{t('حالة البحث عن شغل')}</span>
                    <span className="text-light-secondary font-label text-label-md">{jobStatus ?? '—'}</span>
                  </div>
                </div>
              </div>
            </section>
            {openOffers.length + openInterviews.length + openAbsences.length > 0 ? (
              <div className="flex items-center justify-between gap-3 rounded-xl bg-light-secondary-container text-light-on-secondary-container p-gutter-md">
                <span>{t('مستنيّك ردّك:')}</span>
                <Link className="font-label text-label-md underline" href="/me/offers">
                  {t('افتح عروضي ومقابلاتي ←')}
                </Link>
              </div>
            ) : null}
            {profile.needs_refresh ? <p className="notice">{t('بياناتك بقالها أكتر من 6 شهور. راجعها واحفظها.')}</p> : null}
            <ProfileSections facts={profile.facts} />
            <section className={card} id="about-you">
              <h2 className="font-headline text-headline-md text-light-on-surface">{t('معلومات عنك')}</h2>
              {about.length === 0 ? (
                <p className="text-light-on-surface-variant">{t('لسه مفيش معلومات متسجلة.')}</p>
              ) : (
                <ul className="flex flex-col divide-y divide-light-outline-variant">
                  {about.map((f) => (
                    <li key={f.id} className="py-3 flex flex-col gap-1">
                      <h3 className="font-title text-title-md text-light-on-surface">{t(FACT_TYPES[f.fact_type] ?? f.fact_type)}</h3>
                      <p className="text-body-md text-light-on-surface">{text(f)}</p>
                      <p className="text-label-sm text-light-on-surface-variant">{t(FACT_STATUS[f.status] ?? f.status)}</p>
                      <form action={factAction} className="flex gap-2 mt-1">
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
          <div className="flex flex-col gap-gutter-lg">
            <section className={card}>
              <div className="flex items-center justify-between">
                <h2 className="font-title text-title-md text-light-on-surface">{t('قوة البروفايل')}</h2>
                <strong className="text-light-secondary">{numberLabel(profile.completeness_pct, loc)}%</strong>
              </div>
              <progress className="w-full" value={profile.completeness_pct} max={100} aria-label={t('اكتمال الملف')} />
              {missing.length > 0 || needsConfirmedFact ? (
                <>
                  <p className="text-body-md text-light-on-surface-variant">{t('الناقص في ملفك:')}</p>
                  <ul className="list-disc ps-5 text-body-md text-light-on-surface">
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
                <p className="text-body-md text-light-on-surface-variant">{t('ملفك مكتمل. تمام كده.')}</p>
              )}
            </section>
            <section className={card}>
              <h2 className="font-title text-title-md text-light-on-surface">{t('الـ CV بتاعك')}</h2>
              <p className="text-body-md text-light-on-surface-variant">{t('اعمل CV جاهز ونزّله PDF. اختار تبدأ منين:')}</p>
              <Link className="button" href="/me/cv">
                {t('من بيانات ملفي وصورتي')}
              </Link>
              <Link className="button secondary" href="/me/cv/linkedin">
                {t('من لينكدإن')}
              </Link>
            </section>
          </div>
        </div>
      )}
    </main>
  );
}
