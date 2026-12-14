import { getLangAndT } from '../lib/i18n/server';
import { numberLabel } from '../lib/labels';

/** How many people applied to a job: a number only, shown to everyone. Nothing is shown when the API did not send it. */
export async function Applicants({ n }: { n?: number }) {
  if (n === undefined) return null;
  const { t, lang } = await getLangAndT();
  return (
    <p className="applicants">{n === 0 ? t('كن أول المتقدمين') : t('{n} قدّموا على الوظيفة دي', { n: numberLabel(n, { lang, t }) })}</p>
  );
}
