import { toggleSavedAction } from './me/saved/actions';
import { getLangAndT } from '../lib/i18n/server';
import { MIcon } from './material-icons';

/** Save / saved toggle for one job. Not signed in: the action sends the visitor to sign in and back to `next`. */
export async function SaveButton({ jobId, saved, next, corner }: { jobId: string; saved: boolean; next: string; corner?: boolean }) {
  const { t } = await getLangAndT();
  return (
    <form action={toggleSavedAction} className={corner ? 'save-form corner' : 'save-form'}>
      <input type="hidden" name="job" value={jobId} />
      <input type="hidden" name="saved" value={saved ? 'yes' : 'no'} />
      <input type="hidden" name="next" value={next} />
      <button
        type="submit"
        className={saved ? 'save-button is-saved' : 'save-button'}
        aria-pressed={saved}
        title={corner ? (saved ? t('محفوظة') : t('احفظ الوظيفة')) : undefined}
      >
        <span className="save-star" aria-hidden="true">
          <MIcon name="bookmark" fill={saved} size={20} />
        </span>
        <span className={corner ? 'sr-only' : undefined}>{saved ? t('محفوظة') : t('احفظ الوظيفة')}</span>
      </button>
    </form>
  );
}
