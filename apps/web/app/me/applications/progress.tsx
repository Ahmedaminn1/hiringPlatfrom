import { MIcon } from '../../material-icons';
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
export async function Progress({ status, idle = false }: { status: string; idle?: boolean }) {
  const { t } = await getLangAndT();
  const reached = idle ? 0 : REACHED[status];
  if (reached === undefined || (!idle && !reached)) return null;
  const icons = ['check', 'manage_search', 'groups', 'handshake'] as const;
  return (
    <ol className="rounded-lg bg-light-surface-container-low p-gutter-md grid grid-cols-4 gap-gutter-sm text-center" aria-hidden="true">
      {STEPS.map((s, i) => {
        const done = i < reached - 1;
        const now = i === reached - 1;
        return (
          <li key={s} className="flex flex-col items-center gap-1">
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center ${done ? 'bg-light-secondary text-light-on-secondary' : now ? 'bg-light-primary text-light-on-primary' : 'bg-light-surface-container-highest text-light-on-surface-variant'}`}
            >
              <MIcon name={done ? 'check' : icons[i]!} size={14} />
            </span>
            <span
              className={`font-label text-label-sm ${now ? 'text-light-primary' : done ? 'text-light-on-surface' : 'text-light-on-surface-variant'}`}
            >
              {t(s)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
