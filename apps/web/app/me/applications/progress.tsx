import { msg } from '../../../lib/i18n/lang';
import { getLangAndT } from '../../../lib/i18n/server';

const STEPS = [msg('اتبعت'), msg('اتشاف'), msg('مقابلة'), msg('عرض')];
const REACHED: Record<string, number> = {
  submitted: 1,
  voice_requested: 2,
  under_review: 2,
  shortlisted: 2,
  interview_scheduled: 3,
  offer: 4,
  hired: 4,
};

/** How far an open application has got. A closed one shows only its status; the words above say it all, so this is not read out. */
export async function Progress({ status }: { status: string }) {
  const { t } = await getLangAndT();
  const reached = REACHED[status];
  if (!reached) return null;
  return (
    <ol className="progress" aria-hidden="true">
      {STEPS.map((s, i) => (
        <li key={s} className={i < reached ? 'done' : undefined}>
          {t(s)}
        </li>
      ))}
    </ol>
  );
}
