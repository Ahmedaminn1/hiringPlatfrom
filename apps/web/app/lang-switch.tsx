import { setLang } from './lang-actions';
import type { Lang } from '../lib/i18n/lang';

/** One small button in the header that switches to the other language. */
export function LangSwitch({ lang }: { lang: Lang }) {
  const other: Lang = lang === 'ar' ? 'en' : 'ar';
  return (
    <form action={setLang}>
      <input type="hidden" name="lang" value={other} />
      <button
        type="submit"
        lang={other}
        className="inline-flex items-center justify-center h-11 min-w-[44px] px-2.5 sm:px-3 rounded-md bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant font-mono text-mono-md hover:text-light-primary transition-colors duration-state-change"
        aria-label={other === 'en' ? 'Switch to English' : 'التبديل إلى العربية'}
      >
        {other === 'en' ? 'EN' : 'عربي'}
      </button>
    </form>
  );
}
