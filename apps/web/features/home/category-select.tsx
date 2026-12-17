'use client';

import { useEffect, useRef, useState } from 'react';
import { CATEGORY_LABELS } from '../../lib/job-form';
import styles from './category-select.module.css';

export function CategorySelect() {
  const [value, setValue] = useState('');
  const details = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !details.current?.contains(event.target)) details.current?.removeAttribute('open');
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, []);
  return <details className={styles.select} ref={details} onKeyDown={(event) => {
    if (event.key === 'Escape' && details.current?.open) { details.current.removeAttribute('open'); details.current.querySelector('summary')?.focus(); }
  }}>
    <summary aria-label={`المجال: ${CATEGORY_LABELS[value] ?? 'كل المجالات'}`}>{CATEGORY_LABELS[value] ?? 'كل المجالات'}<span aria-hidden="true">⌄</span></summary>
    <div className={styles.menu} role="group" aria-label="اختيار المجال">
      {([['', 'كل المجالات'], ...Object.entries(CATEGORY_LABELS)] as [string, string][]).map(([key, label]) => <label key={key} className={styles.option}>
        <input type="radio" name="category" value={key} checked={value === key} onChange={() => { setValue(key); details.current?.removeAttribute('open'); details.current?.querySelector('summary')?.focus(); }} />
        <span>{label}</span>
      </label>)}
    </div>
  </details>;
}
