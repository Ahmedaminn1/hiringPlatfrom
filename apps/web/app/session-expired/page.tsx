import Link from 'next/link';
import { MIcon } from '../material-icons';
import { getLangAndT } from '../../lib/i18n/server';
import { safeAdminNext, safeEmployerNext } from '../../lib/safe-path';

export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('الجلسة خلصت — وظفني') };
}

export default async function SessionExpired({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { t } = await getLangAndT();
  const sp = await searchParams;
  const admin = sp.role === 'admin';
  const next = admin ? safeAdminNext(sp.next) : safeEmployerNext(sp.next);
  const login = `${admin ? '/admin/login' : '/employer/login'}?next=${encodeURIComponent(next)}`;
  return (
    <main className="stitch">
      <div className="max-w-md mx-auto px-4 py-16">
        <section className="rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest">
          <div className="bg-light-primary text-light-on-primary flex flex-col items-center gap-gutter-sm px-gutter-xl py-gutter-xl">
            <span className="inline-flex items-center justify-center w-16 h-16 rounded-full border-2 border-light-on-primary">
              <MIcon name="lock" size={32} />
            </span>
            <h1 className="font-headline text-headline-md text-center" style={{ color: '#fff' }}>
              {t('الجلسة خلصت')}
            </h1>
          </div>
          <div className="flex flex-col gap-gutter-lg p-gutter-xl">
            <p className="font-body text-body-md text-light-on-surface-variant text-center">
              {t('عشان أمان حسابك بنقفل الجلسة بعد 45 دقيقة. سجّل دخولك تاني وكمّل من مكانك.')}
            </p>
            <div className="flex flex-col gap-gutter-sm">
              <Link
                href={login}
                className="inline-flex items-center justify-center min-h-[48px] rounded-md bg-light-primary text-light-on-primary font-label text-label-lg"
              >
                {t('سجّل دخول تاني')}
              </Link>
              <Link
                href="/"
                className="inline-flex items-center justify-center min-h-[48px] rounded-md border border-light-outline-variant text-light-on-surface font-label text-label-lg"
              >
                {t('الرئيسية')}
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
