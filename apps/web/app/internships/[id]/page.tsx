import { OwnText } from '../../own-text';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ApiError } from '../../../lib/api';
import { getPublicInternship } from '../../../lib/internships';
import { CATEGORY_LABELS } from '../../../lib/job-form';
import { dateLabel, numberLabel, workplaceLabel } from '../../../lib/labels';
import { getLangAndT } from '../../../lib/i18n/server';
import { MIcon } from '../../material-icons';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('تفاصيل التدريب — وظفني') };
}

const UUIDISH = /^[0-9a-z-]{1,64}$/i;

export default async function InternshipDetails({ params }: { params: Promise<{ id: string }> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const { id } = await params;
  if (!UUIDISH.test(id)) notFound();
  let item;
  try {
    const r = await getPublicInternship(id);
    if (!r.ok) notFound();
    item = r.data;
  } catch (e) {
    if (e instanceof ApiError)
      return (
        <main className="stitch max-w-3xl w-full mx-auto px-4 py-10">
          <p>{t('مقدرناش نحمل التدريب دلوقتي. جرب تاني.')}</p>
        </main>
      );
    throw e;
  }
  const facts: [string, string][] = [
    [t('الشركة'), item.company_name],
    [t('المجال'), t(CATEGORY_LABELS[item.category] ?? item.category)],
    [t('مكان التدريب'), `${t(workplaceLabel(item.workplace))}${item.city ? ` • ${item.city}` : ''}`],
    [t('بيبدأ'), dateLabel(item.starts_on, loc) ?? item.starts_on],
    [t('المدة'), t('{n} أسابيع', { n: numberLabel(item.weeks, loc) })],
    [t('الساعات أسبوعيا'), numberLabel(item.hours_per_week, loc)],
    [t('الأماكن المتاحة'), numberLabel(item.seats_left, loc)],
  ];
  return (
    <main className="stitch flex-1 max-w-4xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-lg">
      <p>
        <Link href="/internships">{t('→ التدريب المدفوع')}</Link>
      </p>
      <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-gutter-md">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-light-on-surface">{item.title}</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            <bdi>{item.company_name}</bdi>
          </p>
        </div>
        <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant px-gutter-lg py-gutter-md flex flex-col gap-1">
          <span className="font-headline text-headline-md text-light-primary tabular-nums">
            {t('{n} جنيه/شهر', { n: numberLabel(item.stipend_monthly, loc) })}
          </span>
          <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
            {t('الإجمالي {n} جنيه', { n: numberLabel(item.stipend_total, loc) })}
          </span>
        </div>
      </header>
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm" aria-label={t('معلومات التدريب')}>
        {facts.map(([k, v]) => (
          <div key={k} className="rounded-md bg-light-surface-container-low p-3 flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">{k}</span>
            <span className="font-label text-label-lg text-light-on-surface">{v}</span>
          </div>
        ))}
      </section>
      <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
        <h2 className="font-headline text-headline-md text-light-on-surface">{t('عن التدريب')}</h2>
        <OwnText text={item.description} className="font-body text-body-lg text-light-on-surface-variant" />
      </section>
      {item.learning_plan.length > 0 ? (
        <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-light-on-surface">{t('هتتعلم إيه وهتسلم إيه')}</h2>
          <ol className="flex flex-col gap-gutter-sm">
            {item.learning_plan.map((o, n) => (
              <li key={n} className="rounded-lg bg-light-surface-container-low p-gutter-md flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-secondary tabular-nums">
                  {o.week_from === o.week_to
                    ? t('الأسبوع {n}', { n: numberLabel(o.week_from, loc) })
                    : t('الأسابيع {a} – {b}', { a: numberLabel(o.week_from, loc), b: numberLabel(o.week_to, loc) })}
                </span>
                <h3 className="font-title text-title-md text-light-on-surface">{o.title}</h3>
                <p className="font-body text-body-md text-light-on-surface-variant">{o.deliverable}</p>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
      <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
        <h2 className="font-title text-title-lg text-light-on-surface">{t('الفرز')}</h2>
        <p className="font-body text-body-md text-light-on-surface-variant">
          {t('مش محتاج خبرة سابقة. الفرز بمهمة الدخول')}
          {item.entry_task_minutes ? ` (${t('{n} دقيقة', { n: numberLabel(item.entry_task_minutes, loc) })})` : ''}.
        </p>
      </section>
      <div>
        <Link href={`/internships/${encodeURIComponent(item.id)}/apply`} className="button">
          <MIcon name="send" size={18} /> {t('قدم على التدريب')}
        </Link>
      </div>
    </main>
  );
}
