import Link from 'next/link';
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
    <main className="home">
      <section className="hero">
        <p className="kicker amber">{t('تدريب مدفوع')}</p>
        <h1>{program?.title ?? t('التدريب المدفوع')}</h1>
        <p>{t('تدريب بمكافأة شهرية في شركة حقيقية، مع مدرب شغال في المجال. مش محتاج خبرة سابقة.')}</p>
        {program ? (
          <p>
            {t('{n} أسابيع', { n: numberLabel(program.weeks, loc) })} ·{' '}
            {t('تبدأ {date}', { date: dateLabel(program.starts_on, loc) ?? '' })}
            {program.shared_session ? ` · ${program.shared_session}` : ''}
          </p>
        ) : null}
      </section>

      <h2>{t('الشركات المشاركة')}</h2>
      {places.length === 0 ? (
        <section className="state">
          <p>{t('لسه مفيش أماكن منشورة. ارجع تاني قريب.')}</p>
        </section>
      ) : (
        <ul className="latest" aria-label={t('أماكن التدريب')}>
          {places.map((i) => (
            <li key={i.id} className="job">
              <div className="row-head">
                <h3>{i.company_name}</h3>
                <span className="pill off">{t('{n} أماكن', { n: numberLabel(i.seats_left, loc) })}</span>
              </div>
              <p>{i.title}</p>
              <p className="facts chips">
                <span>{t('{n} جنيه/شهر', { n: numberLabel(i.stipend_monthly, loc) })}</span>
                <span>{t('{n} ساعة/أسبوع', { n: numberLabel(i.hours_per_week, loc) })}</span>
                <span>{t(workplaceLabel(i.workplace))}</span>
              </p>
              <p className="hint">{t('الإجمالي طول التدريب: {n} جنيه', { n: numberLabel(i.stipend_total, loc) })}</p>
              <Link className="button" href={`/internships/${i.id}/apply`}>
                {t('قدّم')}
              </Link>
            </li>
          ))}
        </ul>
      )}
      <section className="panel">
        <h2>{t('إزاي بنحمي مكافأتك')}</h2>
        <ul>
          <li>{t('المكافأة ومواعيدها مكتوبين، وبتوافق عليهم قبل ما تبدأ.')}</li>
          <li>{t('الشركة بتدفعلك مباشرة، ولو ما وصلتش بنراجع البلاغ.')}</li>
          <li>{t('التدريب بيقوّي فرصتك، بس مش وعد بشغل.')}</li>
        </ul>
      </section>
    </main>
  );
}
