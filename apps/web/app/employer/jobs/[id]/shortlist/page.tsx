import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ApiError } from '../../../../../lib/api';
import { getShortlist, unwrapForCompanyPage, type ShortlistEntry } from '../../../../../lib/company';
import { ShortlistCard } from '../../../shortlist-card';
import { requireStaffToken } from '../../../../../lib/staff-session';
import { getLangAndT } from '../../../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('القايمة المختصرة — وظفني') };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function Shortlist({ params }: { params: Promise<{ id: string }> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const here = `/employer/jobs/${id}/shortlist`;
  const token = await requireStaffToken(here);
  let list: ShortlistEntry[] | null = null;
  try {
    list = unwrapForCompanyPage(await getShortlist(id, token), here);
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
  }
  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <Link
        className="inline-flex items-center min-h-[44px] self-start font-label text-label-md text-light-primary hover:underline"
        href={`/employer/jobs/${id}`}
      >
        {t('← الوظيفة')}
      </Link>
      <h1 className="area-band font-headline text-headline-lg text-light-on-surface">{t('القايمة المختصرة')}</h1>
      {!list ? (
        <section
          className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md items-start"
          role="alert"
        >
          <p>{t('مقدرناش نحمل القايمة دلوقتي. جرب تاني.')}</p>
          <Link className="button" href={here}>
            {t('حاول تاني')}
          </Link>
        </section>
      ) : list.length === 0 ? (
        <section
          className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
          aria-live="polite"
        >
          <p className="text-light-on-surface-variant">{t('لسه مفيش حد في القايمة المختصرة. ضم مرشحين من صفحة الوظيفة.')}</p>
        </section>
      ) : (
        <>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {t('الدرجات لسه مش محسوبة. تحت كل اسم الشروط زي ما المتقدم قالها.')}
          </p>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md" aria-label={t('القايمة المختصرة')}>
            {list.map((a) => (
              <ShortlistCard key={a.application_id} a={a} />
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
