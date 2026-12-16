import { toggleSavedAction } from './me/saved/actions';
import { getLangAndT } from '../lib/i18n/server';

/** Save / saved toggle for one job. Not signed in: the action sends the visitor to sign in and back to `next`. */
export async function SaveButton({ jobId, saved, next }: { jobId: string; saved: boolean; next: string }) {
  const { t } = await getLangAndT();
  return (
    <form action={toggleSavedAction} className="save-form">
      <input type="hidden" name="job" value={jobId} />
      <input type="hidden" name="saved" value={saved ? 'yes' : 'no'} />
      <input type="hidden" name="next" value={next} />
      <button type="submit" className={saved ? 'save-button is-saved' : 'save-button'} aria-pressed={saved}>
        <span aria-hidden="true">{saved ? '★' : '☆'}</span> {saved ? t('محفوظة') : t('احفظ الوظيفة')}
      </button>
    </form>
  );
}
