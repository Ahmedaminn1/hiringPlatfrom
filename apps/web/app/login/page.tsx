import Link from 'next/link';
import { MIcon } from '../material-icons';
import { safeNext } from '../../lib/safe-path';
import { LoginForm } from './login-form';
import { PasswordForm } from './password-form';
import { getLangAndT } from '../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('دخول — وظفني') };
}

export default async function Login({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { t } = await getLangAndT();
  const sp = await searchParams;
  const next = safeNext(sp.next);
  const reset = sp.reset === '1';
  if (reset) {
    return (
      <main className="stitch">
        <div className="relative overflow-hidden flex flex-col justify-center items-center px-4 py-12">
          <svg
            className="pointer-events-none absolute inset-0 w-full h-full"
            viewBox="0 0 1280 800"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <circle cx="160" cy="140" r="210" fill="#DBE4E5" opacity="0.55" />
            <circle cx="1140" cy="680" r="260" fill="#ECEEEE" />
            <path d="M980 80C1060 160 1160 160 1240 80" stroke="#6CF8BB" strokeWidth="20" strokeLinecap="round" opacity="0.35" />
          </svg>
          <div className="relative w-full max-w-md flex flex-col gap-gutter-lg">
            <div className="flex flex-col items-center gap-gutter-sm text-center">
              <h1 className="font-headline text-headline-lg text-light-on-surface">{t('نسيت الباسورد')}</h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {t('اكتب رقم موبايلك، هنبعتلك كود، وبعدها تحط باسورد جديد.')}
              </p>
            </div>
            <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl shadow-md flex flex-col gap-gutter-lg">
              <LoginForm next={next} reset />
            </section>
          </div>
        </div>
      </main>
    );
  }
  const q = `next=${encodeURIComponent(next)}`;
  if (sp.new === '1') {
    return (
      <main className="stitch">
        <div className="relative overflow-hidden flex flex-col justify-center items-center px-4 py-12">
          <svg
            className="pointer-events-none absolute inset-0 w-full h-full"
            viewBox="0 0 1280 800"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <circle cx="160" cy="140" r="210" fill="#DBE4E5" opacity="0.55" />
            <circle cx="1140" cy="680" r="260" fill="#ECEEEE" />
            <path d="M980 80C1060 160 1160 160 1240 80" stroke="#6CF8BB" strokeWidth="20" strokeLinecap="round" opacity="0.35" />
          </svg>
          <div className="relative w-full max-w-md flex flex-col gap-gutter-lg">
            <div className="flex flex-col items-center gap-gutter-sm text-center">
              <h1 className="font-headline text-headline-lg text-light-on-surface">{t('أول مرة هنا؟')}</h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {t('اكتب رقم موبايلك مرة واحدة، هنبعتلك كود، وبعدها تعمل حسابك بالإيميل والباسورد.')}
              </p>
            </div>
            <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl shadow-md flex flex-col gap-gutter-lg">
              <LoginForm next={next} />
            </section>
            <p className="text-center font-body text-body-md text-light-on-surface-variant">
              {t('عندك حساب؟')}{' '}
              <Link href={`/login?${q}`} className="font-label text-light-primary hover:underline">
                {t('ادخل بالإيميل والباسورد')}
              </Link>
            </p>
          </div>
        </div>
      </main>
    );
  }
  return (
    <main className="stitch">
      <div className="relative overflow-hidden flex flex-col justify-center items-center px-4 py-12">
        <svg
          className="pointer-events-none absolute inset-0 w-full h-full"
          viewBox="0 0 1280 800"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <circle cx="160" cy="140" r="210" fill="#DBE4E5" opacity="0.55" />
          <circle cx="1140" cy="680" r="260" fill="#ECEEEE" />
          <path d="M980 80C1060 160 1160 160 1240 80" stroke="#6CF8BB" strokeWidth="20" strokeLinecap="round" opacity="0.35" />
        </svg>
        <div className="relative w-full max-w-md flex flex-col gap-gutter-lg">
          <div className="flex flex-col items-center gap-gutter-sm text-center">
            <h1 className="font-headline text-headline-lg text-light-on-surface">{t('دخول لحسابك')}</h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {t('ادخل بالإيميل أو رقم الموبايل، أو بكود على موبايلك')}
            </p>
          </div>
          <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl shadow-md flex flex-col gap-gutter-lg">
            <nav aria-label={t('نوع الحساب')} className="grid grid-cols-2 gap-gutter-xs p-1 rounded-md bg-light-surface-container-low">
              <span
                aria-current="page"
                className="min-h-[44px] inline-flex items-center justify-center py-2 text-center rounded-sm bg-light-surface-container-lowest text-light-primary font-label text-label-lg shadow-sm"
              >
                {t('باحث عن شغل')}
              </span>
              <Link
                href="/employer/login"
                className="min-h-[44px] inline-flex items-center justify-center py-2 text-center rounded-sm text-light-on-surface-variant font-label text-label-lg hover:text-light-primary"
              >
                {t('شركة')}
              </Link>
            </nav>
            <PasswordForm next={next} />
            <div className="flex items-center gap-gutter-sm" role="separator">
              <div className="h-px flex-1 bg-light-outline-variant"></div>
              <span className="font-label text-label-sm text-light-on-surface-variant">{t('أو')}</span>
              <div className="h-px flex-1 bg-light-outline-variant"></div>
            </div>
            <Link
              href={`/login?new=1&${q}`}
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-md bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low"
            >
              <MIcon name="bolt" size={16} />
              <span>{t('ادخل بكود على موبايلك')}</span>
            </Link>
          </section>
          <p className="text-center font-body text-body-md text-light-on-surface-variant">
            {t('لسه معندكش حساب؟')}{' '}
            <Link
              href={`/login?new=1&${q}`}
              className="inline-flex items-center min-h-[44px] font-label text-light-primary hover:underline"
            >
              {t('سجّل برقم موبايلك')}
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
