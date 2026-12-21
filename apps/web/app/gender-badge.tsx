import { Icon } from './icons';
import { genderLabel } from '../lib/labels';
import type { Translate } from '../lib/i18n/lang';

/** Who the job is for, as a filled badge. Nothing is shown when it is for everyone. */
export function GenderBadge({ code, t }: { code: string | undefined | null; t: Translate }) {
  const label = genderLabel(code);
  if (!label) return null;
  return (
    <span className="gender-badge">
      <Icon name="users" />
      {t(label)}
    </span>
  );
}
