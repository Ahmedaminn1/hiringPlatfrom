import Link from 'next/link';
import { MIcon } from '../material-icons';
import { ApiError } from '../../lib/api';
import { getPublicInternships, getPublicPrograms, type Program, type PublicInternship } from '../../lib/internships';
import { dateLabel, numberLabel, workplaceLabel } from '../../lib/labels';
import { getLangAndT } from '../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('التدريب المدفوع — وظفني') };
}

export default async function PublicInternships() {
  const loc = await getLangAndT();
  const { t } = loc;
  let programs: Program[] = [];
  let places: PublicInternship[] = [];
  let failed = false;
  let soon = false;
  try {
    const [p, i] = await Promise.all([getPublicPrograms(), getPublicInternships()]);
    // Before the admin opens the programme the API answers 404: show a "coming soon" page.
    if (p.ok && i.ok) {
      programs = p.data;
      places = i.data;
    } else soon = true;
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    failed = true;
  }

  if (soon) {
    return (
      <main>
        <h1>{t('التدريب المدفوع')}</h1>
        <section className="state">
          <p>{t('التدريب المدفوع هيتفتح قريبًا. هنظهر هنا أول ما يتفتح التقديم.')}</p>
          <Link className="button" href="/jobs">
            {t('شوف الوظايف دلوقتي')}
          </Link>
        </section>
      </main>
    );
  }

  if (failed) {
    return (
      <main>
        <h1>{t('التدريب المدفوع')}</h1>
        <section className="state" role="alert">
          <p>{t('مقدرناش نحمّل التدريبات دلوقتي. جرّب تاني.')}</p>
          <Link className="button" href="/internships">
            {t('حاول تاني')}
          </Link>
        </section>
      </main>
    );
  }

  const program = programs.find((p) => places.some((i) => i.program_slug === p.slug)) ?? programs[0];
  return (
    <main id="internships" className="stitch">
      <section className="relative overflow-hidden bg-light-surface-container-lowest border-b border-light-outline-variant">
        <svg
          className="pointer-events-none absolute top-0 left-0 w-96 h-full opacity-80"
          viewBox="0 0 400 240"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="90" cy="60" r="130" fill="#F2F4F4" />
          <path d="M-10 210C70 130 170 130 250 210" stroke="#6CF8BB" strokeWidth="20" strokeLinecap="round" opacity="0.35" />
        </svg>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-md">
          <span className="inline-flex items-center gap-gutter-xs px-3.5 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md self-start">
            <MIcon name="school" size={16} />
            {t('تدريب مدفوع')}
          </span>
          <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface">
            {program?.title ?? t('التدريب المدفوع')}
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose">
            {t('تدريب بمكافأة شهرية في شركة حقيقية، مع مدرب شغال في المجال. مش محتاج خبرة سابقة.')}
          </p>
          {program ? (
            <p className="font-label text-label-lg text-light-primary">
              {t('{n} أسابيع', { n: numberLabel(program.weeks, loc) })} •{' '}
              {t('تبدأ {date}', { date: dateLabel(program.starts_on, loc) ?? '' })}
              {program.shared_session ? ` • ${program.shared_session}` : ''}
            </p>
          ) : null}
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-lg">
        {places.length === 0 ? (
          <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg">
            <p className="font-body text-body-md text-light-on-surface">{t('لسه مفيش أماكن منشورة. ارجع تاني قريب.')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch" aria-label={t('أماكن التدريب')}>
            {places.map((i) => (
              <article
                key={i.id}
                className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md hover:border-light-primary"
              >
                <div className="flex items-start justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-md">
                    <span className="w-12 h-12 rounded-md bg-light-surface-variant text-light-primary flex items-center justify-center font-headline text-title-lg shrink-0">
                      {i.company_name.trim().charAt(0)}
                    </span>
                    <div>
                      <h2 className="font-title text-title-lg text-light-on-surface">{i.title}</h2>
                      <p className="font-body text-body-md text-light-on-surface-variant">{i.company_name}</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                    {t('{n} أماكن', { n: numberLabel(i.seats_left, loc) })}
                  </span>
                </div>
                <div className="flex flex-wrap gap-gutter-sm">
                  <span className="px-3 py-1 rounded-full bg-light-surface-container-low text-light-on-surface-variant font-label text-label-md">
                    {t('{n} ساعة/أسبوع', { n: numberLabel(i.hours_per_week, loc) })}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-light-surface-container-low text-light-on-surface-variant font-label text-label-md">
                    {t(workplaceLabel(i.workplace))}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-light-surface-container-low text-light-on-surface-variant font-label text-label-md">
                    {t('الإجمالي طول التدريب: {n} جنيه', { n: numberLabel(i.stipend_total, loc) })}
                  </span>
                </div>
                <div className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between">
                  <span className="font-label text-label-lg text-light-on-surface tabular-nums">
                    {t('{n} جنيه/شهر', { n: numberLabel(i.stipend_monthly, loc) })}
                  </span>
                  <Link href={`/internships/${i.id}/apply`} className="font-label text-label-lg text-light-primary hover:underline">
                    {t('قدّم')}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
        <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-light-on-surface">{t('إزاي بنحمي مكافأتك')}</h2>
          <ul className="flex flex-col gap-gutter-sm">
            {[
              'المكافأة ومواعيدها مكتوبين، وبتوافق عليهم قبل ما تبدأ.',
              'الشركة بتدفعلك مباشرة، ولو ما وصلتش بنراجع البلاغ.',
              'التدريب بيقوّي فرصتك، بس مش وعد بشغل.',
            ].map((x) => (
              <li key={x} className="flex items-start gap-gutter-sm font-body text-body-md text-light-on-surface-variant">
                <MIcon name="check_circle" size={18} className="text-light-secondary shrink-0" />
                {t(x)}
              </li>
            ))}
          </ul>
        </section>
      </section>
    </main>
  );
}
