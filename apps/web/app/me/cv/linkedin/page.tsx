import Link from 'next/link';
import { requireAccessToken } from '../../../../lib/session';
import { getLangAndT } from '../../../../lib/i18n/server';
import { ImportForm } from './import-form';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('الـ CV من لينكدإن — وظفني') };
}

export default async function CvFromLinkedin() {
  const { t } = await getLangAndT();
  await requireAccessToken('/me/cv/linkedin');
  const steps = [
    t('افتح لينكدإن، وادخل على Settings & Privacy ثم Data privacy.'),
    t('اختار Get a copy of your data.'),
    t('علم على Positions وEducation وSkills (أو خد الأرشيف الكامل).'),
    t('اطلب الملف. لينكدإن بيبعتلك لينك على الإيميل، ساعات في دقايق وساعات بعد شوية.'),
    t('نزل الـ ZIP وارفعه هنا زي ما هو.'),
  ];
  return (
    <main className="stitch flex-1 max-w-3xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-lg">
      <div className="pro-title-band flex flex-col gap-gutter-xs">
        <Link href="/me/profile" className="font-label text-label-md text-light-primary hover:underline">
          {t('رجوع لملفي')}
        </Link>
        <h1 className="font-headline text-headline-lg text-light-on-surface">{t('اعمل الـ CV من لينكدإن')}</h1>
        <p className="font-body text-body-lg text-light-on-surface-variant">
          {t(
            'لينكدإن مش بيسمح لأي موقع يقرا حسابك. اللي بنعمله إنك تنزل بياناتك منه بنفسك وترفعها هنا، وإحنا نحولها لخبرات وتعليم ومهارات في ملفك.',
          )}
        </p>
      </div>
      <div className="li-grid">
        <section className="li-steps" aria-labelledby="li-steps-h">
          <h2 id="li-steps-h" className="font-title text-title-md text-light-on-surface">
            {t('إزاي تجيب الملف')}
          </h2>
          <ol>
            {steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {t('الملف بيتقرا وقت الرفع بس ومبنخزنوش. اللي بيتحفظ هو اللي إنت بتختاره.')}
          </p>
        </section>
        <section className="li-upload" aria-labelledby="li-up-h">
          <h2 id="li-up-h" className="font-title text-title-md text-light-on-surface">
            {t('ارفع الملف')}
          </h2>
          <ImportForm />
        </section>
      </div>
    </main>
  );
}
