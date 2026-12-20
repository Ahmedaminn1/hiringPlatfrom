import { toggleSavedAction } from './me/saved/actions';
import { getLangAndT } from '../lib/i18n/server';
import { MIcon } from './material-icons';

/** Save / saved toggle for one job. Not signed in: the action sends the visitor to sign in and back to `next`. */
export async function SaveButton({
  jobId,
  saved,
  next,
  corner,
  variant,
}: {
  jobId: string;
  saved: boolean;
  next: string;
  corner?: boolean;
  variant?: 'stitch' | 'stitch-wide';
}) {
  const { t } = await getLangAndT();
  if (variant === 'stitch-wide') {
    return (
      <form action={toggleSavedAction}>
        <input type="hidden" name="job" value={jobId} />
        <input type="hidden" name="saved" value={saved ? 'yes' : 'no'} />
        <input type="hidden" name="next" value={next} />
        <button
          type="submit"
          aria-pressed={saved}
          className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-md bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low"
        >
          <MIcon name={saved ? 'bookmark' : 'bookmark_border'} fill={saved} size={18} />
          <span>{saved ? t('محفوظة') : t('احفظ الوظيفة')}</span>
        </button>
      </form>
    );
  }
  if (variant === 'stitch') {
    return (
      <form action={toggleSavedAction}>
        <input type="hidden" name="job" value={jobId} />
        <input type="hidden" name="saved" value={saved ? 'yes' : 'no'} />
        <input type="hidden" name="next" value={next} />
        <button
          type="submit"
          aria-pressed={saved}
          aria-label={saved ? t('محفوظة') : t('احفظ الوظيفة')}
          className={`w-11 h-11 rounded-md border border-light-outline-variant flex items-center justify-center hover:text-light-primary ${saved ? 'text-light-primary' : 'text-light-on-surface-variant'}`}
        >
          <MIcon name={saved ? 'bookmark' : 'bookmark_border'} fill={saved} size={18} />
        </button>
      </form>
    );
  }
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
