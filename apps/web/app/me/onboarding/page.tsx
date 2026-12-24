import Link from 'next/link';
import { MIcon } from '../../material-icons';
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
    <main className="stitch flex-1 max-w-4xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-lg">
      <p>
        <Link href="/me/applications">{t('→ طلباتي')}</Link>
      </p>
      <header className="pro-title-band flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">{t('استلامي')}</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">{t('جهز الأوراق المطلوبة قبل أول يوم عمل')}</p>
        </div>
        {documents.length > 0 ? (
          <span className="px-3.5 py-1.5 rounded-full bg-light-surface-variant text-light-primary font-label text-label-md self-start sm:self-auto tabular-nums">
            {t('اتقبل {a} من {b}', { a: documents.filter((d) => d.status === 'accepted').length, b: documents.length })}
          </span>
        ) : null}
      </header>
      {!items ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمل الصفحة دلوقتي. جرب تاني.')}
        </p>
      ) : documents.length === 0 ? (
        <section className="state">
          <p>{t('مفيش مستندات مطلوبة منك دلوقتي.')}</p>
        </section>
      ) : (
        <>
          <p>{t('المستندات دي الشركة اللي اتعينت فيها محتاجاها. بتتمسح بعد مدة الاحتفاظ من قبولها.')}</p>
          <ul className="plain" aria-label={t('المستندات المطلوبة')}>
            {documents.map((i) => (
              <li key={i.id} className="panel">
                <div className="row-head">
                  <div className="flex items-center gap-gutter-sm">
                    <span className={i.status === 'accepted' ? 'text-light-secondary' : 'text-light-primary'}>
                      <MIcon name={i.status === 'accepted' ? 'check_circle' : 'add_circle'} size={28} />
                    </span>
                    <div>
                      <h2 className="font-title text-title-lg text-light-on-surface">{i.title}</h2>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        <bdi>{i.company_name}</bdi>
                      </p>
                    </div>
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
