'use client';

// The loading state of the jobs list (rule G1). Shown while the server asks the API.

import { useT } from '../../../lib/i18n/client';

export default function Loading() {
  const t = useT();
  return (
    <main aria-busy="true">
      <h1>{t('الوظايف')}</h1>
      <p role="status">{t('بنحمّل الوظايف…')}</p>
    </main>
  );
}
