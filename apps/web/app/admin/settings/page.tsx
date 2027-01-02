import { redirect } from 'next/navigation';
import { getSettings } from '../../../lib/admin';
import { loadForAdmin } from '../../../lib/admin-page';
import { adminMe, isOwner } from '../../../lib/admin-me';
import { LOGIN_SETTINGS, OTP_CODE_SETTINGS, OTP_LIMIT_SETTINGS, SETTING_LABELS } from '../../../lib/labels';
import { Outcome } from '../outcome';
import { saveSettingsAction } from './actions';
import { SettingsGroup } from './group';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('إعدادات المنصة — وظفني'), robots: { index: false, follow: false } };
}

export default async function Settings({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { t } = await getLangAndT();
  const sp = await searchParams;
  if (!isOwner(await adminMe())) redirect('/admin/no-access');
  const all = await loadForAdmin('/admin/settings', getSettings);
  const numbers = Object.entries(all ?? {}).filter((e): e is [string, number] => typeof e[1] === 'number');
  const grouped = new Set([...OTP_LIMIT_SETTINGS, ...OTP_CODE_SETTINGS, ...LOGIN_SETTINGS].map(([key]) => key));

  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <h1 className="area-band font-headline text-headline-lg text-light-on-surface">{t('إعدادات المنصة')}</h1>
      <p className="font-body text-body-md text-light-on-surface-variant">{t('التعديل لمشرف أول بس، وبيتسجل في سجل العمليات.')}</p>
      <Outcome sp={sp} done={t('الإعداد اتحفظ.')} />
      {!all ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمل الإعدادات دلوقتي. جرب تاني.')}
        </p>
      ) : (
        <>
          <SettingsGroup
            id="login"
            title={t('دخول الشركات والأدمن بالباسورد')}
            fields={LOGIN_SETTINGS}
            values={all}
            here="/admin/settings"
          />
          <h2 className="font-title text-title-lg text-light-on-surface">{t('إعدادات تانية')}</h2>
          <ul className="grid grid-cols-1 gap-gutter-md">
            {numbers
              .filter(([key]) => !grouped.has(key))
              .map(([key, value]) => (
                <li
                  key={key}
                  className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
                >
                  <form action={saveSettingsAction} className="flex flex-wrap items-end justify-between gap-gutter-md">
                    <input type="hidden" name={`was:${key}`} value={value} />
                    <div className="flex flex-col gap-gutter-xs flex-1 min-w-[14rem]">
                      <label htmlFor={key} className="font-label text-label-lg text-light-on-surface">
                        {t(SETTING_LABELS[key] ?? key)}
                      </label>
                      <input
                        id={key}
                        name={key}
                        type="text"
                        inputMode="numeric"
                        dir="ltr"
                        defaultValue={value}
                        required
                        className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 max-w-xs"
                      />
                    </div>
                    <button className="button secondary" type="submit">
                      {t('احفظ')}
                    </button>
                  </form>
                </li>
              ))}
          </ul>
        </>
      )}
    </main>
  );
}
