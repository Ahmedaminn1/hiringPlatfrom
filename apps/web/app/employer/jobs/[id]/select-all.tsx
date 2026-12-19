'use client';

import { useT } from '../../../../lib/i18n/client';

/** Ticks or clears every applicant box of the form it sits in. */
export function SelectAll() {
  const t = useT();
  return (
    <button
      type="button"
      className="inline-flex items-center min-h-[44px] px-4 rounded-full border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-md text-light-on-surface-variant"
      onClick={(e) => {
        const boxes = Array.from(e.currentTarget.form?.querySelectorAll<HTMLInputElement>('input[name="ids"]') ?? []);
        const all = boxes.every((b) => b.checked);
        for (const b of boxes) b.checked = !all;
      }}
    >
      {t('تحديد الكل')}
    </button>
  );
}
