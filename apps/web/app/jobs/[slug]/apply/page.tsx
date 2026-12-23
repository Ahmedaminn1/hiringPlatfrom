import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ApiError } from '../../../../lib/api';
import { getApplyForm, getMyAccount, getPublicJob, unwrapForPage, type ApplyForm } from '../../../../lib/candidate';
import { dateLabel, numberLabel } from '../../../../lib/labels';
import { getMyCv } from '../../../../lib/cv';
import { requireAccessToken } from '../../../../lib/session';
import { CvBox } from '../../../me/profile/cv-box';
import { ApplyFormView } from './apply-form';
import { getLangAndT } from '../../../../lib/i18n/server';
import { Toast } from '../../../toast';
import { profileToast } from './reasons';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('التقديم — وظفني') };
}

export default async function Apply({ params }: { params: Promise<{ slug: string }> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const { slug } = await params;
  const here = `/jobs/${encodeURIComponent(slug)}/apply`;
  const token = await requireAccessToken(here);

  let title = '';
  let form: ApplyForm | null = null;
  let gone = false;
  let failed = false;
  let needsCv = false;
  let needsAccount = false;
  try {
    // A signed-in phone is not yet an account: the candidate makes one first (name, email, password).
    const acct = await getMyAccount(token);
    if (acct.ok && !acct.data.has_account) needsAccount = true;
    const job = await getPublicJob(slug);
    if (!job.ok) {
      if (job.problem.status === 404) notFound();
      if (job.problem.status === 410) gone = true;
      else failed = true;
    } else {
      title = job.data.title;
      // No CV, no application: the candidate uploads it here and comes straight back.
      const cv = await getMyCv(token);
      if (cv.ok && !cv.data.has_cv) needsCv = true;
      const f = await getApplyForm(job.data.id, token);
      if (f.ok) form = f.data;
      else if (f.problem.status === 410) gone = true;
      else if (f.problem.status === 404) notFound();
      else form = unwrapForPage(f, here);
    }
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    failed = true;
    console.error(JSON.stringify({ event: 'apply_form_failed', reason: e.message, status: e.status }));
  }

  if (needsAccount) redirect(`/me/account?next=${encodeURIComponent(here)}`);

  if (gone || failed || !form) {
    return (
      <main className="stitch flex-1 max-w-2xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-md">
        <h1 className="pro-title-band font-headline text-headline-lg text-light-on-surface">{t('التقديم')}</h1>
        <section className="state" role={failed ? 'alert' : undefined} aria-live="polite">
          <p>{gone ? t('الوظيفة دي مش متاحة للتقديم دلوقتي.') : t('مقدرناش نحمل صفحة التقديم دلوقتي. جرب تاني.')}</p>
          <Link className="button" href={gone ? '/jobs' : here}>
            {gone ? t('شوف وظايف تانية') : t('حاول تاني')}
          </Link>
        </section>
      </main>
    );
  }

  if (needsCv) {
    return (
      <main className="stitch flex-1 max-w-2xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-md">
        <p>
          <Link href={`/jobs/${encodeURIComponent(slug)}`}>{t('← الوظيفة')}</Link>
        </p>
        <h1 className="pro-title-band font-headline text-headline-lg text-light-on-surface">{t('قبل ما تقدم: ارفع سيرتك الذاتية')}</h1>
        <p className="notice rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md" role="status">
          {t('عشان تقدم على «{title}» لازم يكون عندك سيرة ذاتية (CV) مرفوعة. بعد الرفع هترجع لصفحة التقديم على طول.', { title })}
        </p>
        <CvBox has={false} next={here} />
      </main>
    );
  }

  if (form.already_applied) {
    return (
      <main className="stitch flex-1 max-w-2xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-md">
        <h1 className="pro-title-band font-headline text-headline-lg text-light-on-surface">{title}</h1>
        <section className="state" aria-live="polite">
          <p>{t('إنت قدمت على الوظيفة دي قبل كده.')}</p>
          <Link className="button" href="/me/applications">
            {t('طلباتي')}
          </Link>
        </section>
      </main>
    );
  }

  if (form.quota.used >= form.quota.weekly_limit) {
    const resets = dateLabel(form.quota.resets_at, loc);
    return (
      <main className="stitch flex-1 max-w-2xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-md">
        <h1 className="pro-title-band font-headline text-headline-lg text-light-on-surface">{title}</h1>
        <section className="state" aria-live="polite">
          <p>
            {t('خلصت حصتك الأسبوعية ({n} طلبات).', { n: numberLabel(form.quota.weekly_limit, loc) })}
            {resets ? ` ${t('بتتجدد {date}.', { date: resets })}` : ''} {t('تقدر تسحب طلب مفتوح، بس السحب مابيرجعش الحصة.')}
          </p>
          <Link className="button secondary" href="/me/applications">
            {t('طلباتي')}
          </Link>
        </section>
      </main>
    );
  }

  if (form.missing_profile && form.missing_profile.length > 0) {
    const toast = profileToast(form.missing_profile, t, slug);
    return (
      <main className="stitch flex-1 max-w-2xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-md">
        <p>
          <Link href={`/jobs/${encodeURIComponent(slug)}`}>{t('← الوظيفة')}</Link>
        </p>
        <h1 className="pro-title-band font-headline text-headline-lg text-light-on-surface">{t('قبل ما تقدم: كمل ملفك')}</h1>
        <p>{t('الشركة بتشوف ملفك مع طلبك، فمحتاجين الأساسيات الأول.')}</p>
        <Toast inline toast={toast} />
      </main>
    );
  }

  return (
    <main className="stitch flex-1 max-w-2xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-md">
      <p>
        <Link href={`/jobs/${encodeURIComponent(slug)}`}>{t('← الوظيفة')}</Link>
      </p>
      <h1 className="pro-title-band font-headline text-headline-lg text-light-on-surface">{t('التقديم على: {title}', { title })}</h1>
      <ApplyFormView slug={slug} form={form} idempotencyKey={crypto.randomUUID()} />
    </main>
  );
}
