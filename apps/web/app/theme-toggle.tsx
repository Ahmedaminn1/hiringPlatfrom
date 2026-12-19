'use client';

import { useEffect, useState } from 'react';
import { useT } from '../lib/i18n/client';
import { MIcon } from './material-icons';

type Theme = 'light' | 'dark';

/** Header button that flips between light and dark. The choice is kept in a cookie (and applied before first paint by the inline script in the layout). */
export function ThemeToggle() {
  const t = useT();
  const [theme, setTheme] = useState<Theme>('light');
  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  }, []);
  function flip() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    document.cookie = `theme=${next}; path=/; max-age=31536000; samesite=lax`;
    setTheme(next);
  }
  return (
    <button
      type="button"
      className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-md bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container hover:text-light-primary transition-colors duration-state-change"
      onClick={flip}
      aria-label={theme === 'dark' ? t('الوضع الفاتح') : t('الوضع الداكن')}
    >
      <MIcon name={theme === 'dark' ? 'light_mode' : 'dark_mode'} size={18} />
    </button>
  );
}
