'use client';

import { useT } from '../../../lib/i18n/client';

/** The browser's own print dialog saves the page as a PDF. */
export function PrintButton() {
  const t = useT();
  return (
    <button type="button" className="button" onClick={() => window.print()}>
      {t('نزّل CV بصيغة PDF')}
    </button>
  );
}
