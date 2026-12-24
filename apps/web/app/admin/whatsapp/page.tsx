import Link from 'next/link';
import { getOtpStats, getSettings, type OtpDay } from '../../../lib/admin';
import { loadForAdmin } from '../../../lib/admin-page';
import { getLangAndT } from '../../../lib/i18n/server';
import { dateLabel, numberLabel, OTP_CODE_SETTINGS, OTP_LIMIT_SETTINGS } from '../../../lib/labels';
import { Outcome } from '../outcome';
import { SettingsGroup } from '../settings/group';

const HERE = '/admin/whatsapp';
const PERIODS = [1, 7, 30];

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('رسايل الواتساب — وظفني'), robots: { index: false, follow: false } };
}

export default async function WhatsAppSettings({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const sp = await searchParams;
  const days = PERIODS.find((d) => String(d) === sp.days) ?? 7;
  const [values, stats] = await Promise.all([loadForAdmin(HERE, getSettings), loadForAdmin(HERE, (token) => getOtpStats(days, token))]);
  const total = (k: Exclude<keyof OtpDay, 'day'>) => (stats ?? []).reduce((sum, d) => sum + d[k], 0);
  const sent = total('sent');
  const reported = total('delivered') + total('failed');
  const share = (n: number) => (sent ? t('{n}% من اللي اتبعت', { n: numberLabel(Math.round((n / sent) * 100), loc) }) : null);
  const periodName = (d: number) => (d === 1 ? t('النهارده') : d === 7 ? t('آخر أسبوع') : t('آخر شهر'));
  return (
    <main className="stitch adm-page">
      <h1 className="area-band font-headline text-headline-lg text-light-on-surface">{t('رسايل الواتساب')}</h1>
      <p className="font-body text-body-md text-light-on-surface-variant">
        {t('أكواد الدخول اللي بتتبعت للمتقدمين. التغيير بيسري على طول، ولمشرف أول بس.')}
      </p>
      <Outcome sp={sp} done={t('الإعداد اتحفظ.')} />
      <section aria-labelledby="messages" className="adm-section">
        <div className="otp-head">
          <h2 id="messages" className="font-title text-title-lg text-light-on-surface">
            {t('الرسايل')}
          </h2>
          <nav aria-label={t('الفترة')} className="otp-periods">
            {PERIODS.map((d) => (
              <Link key={d} href={`${HERE}?days=${d}`} aria-current={d === days ? 'page' : undefined}>
                {periodName(d)}
              </Link>
            ))}
          </nav>
        </div>
        {!stats ? (
          <p className="error" role="alert">
            {t('مقدرناش نحمل أعداد الرسايل دلوقتي. جرب تاني.')}
          </p>
        ) : sent === 0 ? (
          <p className="font-body text-body-md text-light-on-surface-variant">{t('مفيش أكواد اتبعتت في الفترة دي.')}</p>
        ) : (
          <>
            <dl className="otp-totals">
              <div>
                <dt>{t('اتبعت')}</dt>
                <dd>{numberLabel(sent, loc)}</dd>
              </div>
              <div>
                <dt>{t('وصل')}</dt>
                <dd>{numberLabel(total('delivered'), loc)}</dd>
                <dd className="share">{share(total('delivered'))}</dd>
              </div>
              <div>
                <dt>{t('اتقرا')}</dt>
                <dd>{numberLabel(total('read'), loc)}</dd>
                <dd className="share">{share(total('read'))}</dd>
              </div>
              <div className={total('failed') ? 'bad' : undefined}>
                <dt>{t('ما وصلش')}</dt>
                <dd>{numberLabel(total('failed'), loc)}</dd>
                <dd className="share">{share(total('failed'))}</dd>
              </div>
            </dl>
            {reported === 0 ? (
              <p className="font-body text-body-md text-light-on-surface-variant">
                {t('واتساب لسه ما بعتش حالة أي رسالة في الفترة دي، فمش معروف وصلت ولا لأ.')}
              </p>
            ) : null}
            {days > 1 ? (
              <table className="otp-days">
                <thead>
                  <tr>
                    <th scope="col">{t('اليوم')}</th>
                    <th scope="col">{t('اتبعت')}</th>
                    <th scope="col">{t('وصل')}</th>
                    <th scope="col">{t('اتقرا')}</th>
                    <th scope="col">{t('ما وصلش')}</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.map((d) => (
                    <tr key={d.day}>
                      <th scope="row">{dateLabel(d.day, loc)}</th>
                      <td>{numberLabel(d.sent, loc)}</td>
                      <td>{numberLabel(d.delivered, loc)}</td>
                      <td>{numberLabel(d.read, loc)}</td>
                      <td>{numberLabel(d.failed, loc)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : null}
          </>
        )}
      </section>
      {!values ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمل الإعدادات دلوقتي. جرب تاني.')}
        </p>
      ) : (
        <>
          <SettingsGroup id="limits" title={t('عدد الأكواد')} fields={OTP_LIMIT_SETTINGS} values={values} here={HERE} />
          <SettingsGroup id="code" title={t('الكود نفسه')} fields={OTP_CODE_SETTINGS} values={values} here={HERE} />
        </>
      )}
    </main>
  );
}
