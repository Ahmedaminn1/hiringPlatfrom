import Link from 'next/link';
import { ApiError } from '../../../lib/api';
import { unwrapForPage } from '../../../lib/candidate';
import { myOnboarding, type MyItem } from '../../../lib/onboarding';
import { ITEM_STATUS } from '../../../lib/post-hire';
import { requireAccessToken } from '../../../lib/session';
import { UploadForm } from './upload-form';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('استلامي — وظفني') };
}

const HERE = '/me/onboarding';

async function load(token: string): Promise<MyItem[] | null> {
  try {
    return unwrapForPage(await myOnboarding(token), HERE);
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    return null;
  }
}

export default async function MyOnboarding() {
  const { t } = await getLangAndT();
  const items = await load(await requireAccessToken(HERE));
  const documents = items?.filter((i) => i.kind === 'document') ?? [];
  return (
    <main className="stitch flex-1 max-w-2xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-md">
      <p>
        <Link href="/me/applications">{t('← طلباتي')}</Link>
      </p>
      <h1 className="font-headline text-headline-lg text-light-on-surface">{t('استلامي')}</h1>
      {!items ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمّل الصفحة دلوقتي. جرّب تاني.')}
        </p>
      ) : documents.length === 0 ? (
        <section className="state">
          <p>{t('مفيش مستندات مطلوبة منك دلوقتي.')}</p>
        </section>
      ) : (
        <>
          <p>{t('المستندات دي الشركة اللي اتعيّنت فيها محتاجاها. بتتمسح بعد مدة الاحتفاظ من قبولها.')}</p>
          <ul className="plain" aria-label={t('المستندات المطلوبة')}>
            {documents.map((i) => (
              <li key={i.id} className="panel">
                <div className="row-head">
                  <div>
                    <h2 className="font-title text-title-lg text-light-on-surface">{i.title}</h2>
                    <p className="font-body text-body-md text-light-on-surface-variant">{i.company_name}</p>
                  </div>
                  <span className={`pill ${i.status === 'accepted' ? 'on' : 'off'}`}>
                    {i.status === 'uploaded' ? t('مستني المراجعة') : ITEM_STATUS[i.status]}
                  </span>
                </div>
                {i.reject_note ? <p className="error">{i.reject_note}</p> : null}
                {i.status === 'pending' || i.status === 'rejected' ? <UploadForm id={i.id} title={i.title} /> : null}
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
