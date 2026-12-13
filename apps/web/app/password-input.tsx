'use client';

import { useState, type InputHTMLAttributes } from 'react';
import { Icon } from './icons';

/** A password field with an eye button that shows or hides what was typed. Everything else is a plain input. */
export function PasswordInput(props: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) {
  const [shown, setShown] = useState(false);
  return (
    <span className="pw">
      <input {...props} type={shown ? 'text' : 'password'} />
      <button
        type="button"
        className="pw-toggle"
        aria-label={shown ? 'إخفاء' : 'إظهار'}
        aria-pressed={shown}
        title={shown ? 'إخفاء' : 'إظهار'}
        onClick={() => setShown((s) => !s)}
      >
        <Icon name={shown ? 'eyeoff' : 'eye'} />
      </button>
    </span>
  );
}
