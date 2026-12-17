import Link from 'next/link';
import type { JobAlerts } from '../../../lib/job-alerts';
import { getLangAndT } from '../../../lib/i18n/server';
import { disableJobAlerts, enableJobAlerts } from './alert-actions';

const RESULT: Record<string, string> = {
  on: 'فعّلنا التنبيهات. هيوصلك إيميل لما تنزل وظايف جديدة تناسب ملفك وطلباتك، بحد أقصى إيميل في الساعة.',
  off: 'وقّفنا التنبيهات.',
  problem: 'معرفناش نكمّل. جرّب تاني.',
};

/** Job alerts by email: agree (with the text), then one switch. Matching is automatic (city, fields of applied/saved jobs). Nothing is on until the candidate agrees. */
export async function JobAlertsBox({ alerts, result }: { alerts: JobAlerts | null; result?: string }) {
  const { t } = await getLangAndT();
  if (!alerts) return null;
  const msg = result && RESULT[result] ? t(RESULT[result] as string) : null;
  return (
    <section className="panel" aria-labelledby="job-alerts" id="job-alerts-box">
      <h2 id="job-alerts">{t('تنبيهات الوظايف على الإيميل')}</h2>
      {msg ? (
        <p className={result === 'problem' ? 'error' : 'notice'} role={result === 'problem' ? 'alert' : 'status'}>
          {msg}
        </p>
      ) : null}
      {!alerts.has_email ? (
        <p className="hint">
          {t('ضيف إيميل لحسابك الأول عشان توصلك التنبيهات.')} <Link href="/me/account">{t('حسابي')}</Link>
        </p>
      ) : alerts.enabled ? (
        <>
          <p className="hint">
            {t(
              'شغّالة. هنبعتلك إيميل لما تنزل وظيفة جديدة تناسب مدينتك والمجالات اللي قدّمت عليها أو حفظتها، بحد أقصى إيميل في الساعة. مش هنبعتلك وظيفة قدّمت عليها قبل كده.',
            )}
          </p>
          <form action={disableJobAlerts}>
            <button type="submit" className="button secondary">
              {t('وقّف التنبيهات')}
            </button>
          </form>
        </>
      ) : (
        <form action={enableJobAlerts} className="form">
          <p className="hint">{alerts.text_ar}</p>
          <label className="check">
            <input type="checkbox" name="agree" value="yes" required />
            {t('موافق')}
          </label>
          <button type="submit" className="button">
            {t('فعّل التنبيهات')}
          </button>
        </form>
      )}
    </section>
  );
}
