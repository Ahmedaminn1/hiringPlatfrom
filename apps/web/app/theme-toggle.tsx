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
    <button type="button" className="theme-toggle" onClick={flip} aria-label={theme === 'dark' ? t('الوضع الفاتح') : t('الوضع الداكن')}>
      <MIcon name={theme === 'dark' ? 'light_mode' : 'dark_mode'} size={22} />
    </button>
  );
}
