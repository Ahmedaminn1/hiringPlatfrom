import type { Metadata } from 'next';
import { getLangAndT } from '../../../lib/i18n/server';
import { ApiError } from '../../../lib/api';
import { unsubscribeJobAlerts } from '../../../lib/job-alerts';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { robots: { index: false, follow: false }, referrer: 'no-referrer' };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SIG = /^[0-9a-f]{64}$/;

async function confirm(form: FormData): Promise<void> {
  'use server';
  const c = String(form.get('c') ?? '');
  const s = String(form.get('s') ?? '');
  const { redirect } = await import('next/navigation');
  let ok = false;
  if (UUID.test(c) && SIG.test(s)) {
    try {
      ok = (await unsubscribeJobAlerts(c, s)).ok;
    } catch (e) {
      if (!(e instanceof ApiError)) throw e;
    }
  }
  redirect(`/alerts/unsubscribe?done=${ok ? 'yes' : 'no'}`);
}

/** The link in the alert email. Opening it changes nothing (mail apps pre-open links); the button does. */
export default async function Unsubscribe({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { t } = await getLangAndT();
  const sp = await searchParams;
  const c = typeof sp.c === 'string' ? sp.c : '';
  const s = typeof sp.s === 'string' ? sp.s : '';
  const done = sp.done;
  return (
    <main className="stitch flex-1 max-w-2xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-md">
      <h1 className="font-headline text-headline-lg text-light-on-surface">{t('تنبيهات الوظايف')}</h1>
      {done === 'yes' ? (
        <p className="notice rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md" role="status">
          {t('وقّفنا التنبيهات. مش هيوصلك إيميلات وظايف تاني.')}
        </p>
      ) : done === 'no' ? (
        <p className="error" role="alert">
          {t('اللينك مش صالح. افتح ملفك على وظفني ووقّف التنبيهات من هناك.')}
        </p>
      ) : (
        <form action={confirm} className="form">
          <p>{t('عايز توقّف تنبيهات الوظايف على الإيميل؟')}</p>
          <input type="hidden" name="c" value={UUID.test(c) ? c : ''} />
          <input type="hidden" name="s" value={SIG.test(s) ? s : ''} />
          <button type="submit" className="button">
            {t('أيوه، وقّفها')}
          </button>
        </form>
      )}
    </main>
  );
}
