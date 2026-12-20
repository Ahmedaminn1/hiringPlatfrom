'use client';

import Link from 'next/link';
import { useT } from '../lib/i18n/client';

/** An unexpected failure in any page. Nothing about the error itself is shown to the reader. */
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  const t = useT();
  return (
    <main className="stitch flex-1 max-w-2xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-md">
      <h1 className="font-headline text-headline-lg text-light-on-surface">{t('حصلت مشكلة عندنا')}</h1>
      <p role="alert">{t('مقدرناش نعرض الصفحة. جرّب تاني بعد شوية.')}</p>
      <button className="button" type="button" onClick={() => retry()}>
        {t('جرّب تاني')}
      </button>
      <p>
        <Link href="/">{t('الرئيسية')}</Link>
      </p>
    </main>
  );
}
