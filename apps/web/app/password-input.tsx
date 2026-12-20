'use client';

import { useState, type InputHTMLAttributes } from 'react';
import { Icon } from './icons';
import { useT } from '../lib/i18n/client';

/** A password field with an eye button that shows or hides what was typed. Everything else is a plain input. */
export function PasswordInput(props: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) {
  const t = useT();
  const [shown, setShown] = useState(false);
  return (
    <span className="pw" dir={props.dir}>
      <input {...props} type={shown ? 'text' : 'password'} />
      <button
        type="button"
        className="pw-toggle"
        aria-label={shown ? t('إخفاء') : t('إظهار')}
        aria-pressed={shown}
        title={shown ? t('إخفاء') : t('إظهار')}
        onClick={() => setShown((s) => !s)}
      >
        <Icon name={shown ? 'eyeoff' : 'eye'} />
      </button>
    </span>
  );
}
