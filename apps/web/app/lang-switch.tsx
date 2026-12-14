import { setLang } from './lang-actions';
import type { Lang } from '../lib/i18n/lang';

/** One small button in the header that switches to the other language. */
export function LangSwitch({ lang }: { lang: Lang }) {
  const other: Lang = lang === 'ar' ? 'en' : 'ar';
  return (
    <form action={setLang} className="lang-switch">
      <input type="hidden" name="lang" value={other} />
      <button type="submit" lang={other} aria-label={other === 'en' ? 'Switch to English' : 'التبديل إلى العربية'}>
        {other === 'en' ? 'EN' : 'عربي'}
      </button>
    </form>
  );
}
