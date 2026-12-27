import { getLangAndT } from '../../../lib/i18n/server';
import { Icon } from '../../icons';
import { setListedAction } from './actions';

/** The last cell of a row: takes it off the list, or puts it back from the removed ones. */
export async function ListedButton({
  kind,
  id,
  hidden,
  label,
}: {
  kind: 'companies' | 'applicants';
  id: string;
  hidden: boolean;
  label: string;
}) {
  const { t } = await getLangAndT();
  return (
    <form action={setListedAction} className="adm-listed">
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="hidden" value={hidden ? '0' : '1'} />
      <button type="submit" className={hidden ? 'adm-trash adm-restore' : 'adm-trash'} aria-label={label} title={label}>
        {hidden ? t('رجّع') : <Icon name="trash" />}
      </button>
    </form>
  );
}
