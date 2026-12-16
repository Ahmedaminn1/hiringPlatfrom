import { toggleSavedAction } from './me/saved/actions';
import { getLangAndT } from '../lib/i18n/server';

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
        <svg className="save-star" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3.2l2.7 5.5 6 .9-4.35 4.25 1.03 6-5.38-2.83-5.38 2.83 1.03-6L3.3 9.6l6-.9z" />
        </svg>
        <span className={corner ? 'sr-only' : undefined}>{saved ? t('محفوظة') : t('احفظ الوظيفة')}</span>
      </button>
    </form>
  );
}
