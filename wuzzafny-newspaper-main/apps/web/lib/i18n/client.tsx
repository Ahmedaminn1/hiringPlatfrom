'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { EN } from './en';
import { translator, type Lang, type Translate } from './lang';

const Ctx = createContext<Lang>('ar');

export function LangProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  return <Ctx.Provider value={lang}>{children}</Ctx.Provider>;
}

export const useLang = (): Lang => useContext(Ctx);

/** For client components: `const t = useT()`. */
export function useT(): Translate {
  const lang = useContext(Ctx);
  return useMemo(() => translator(lang, EN), [lang]);
}

/** The language and translator together, for the label helpers that format numbers and dates (`numberLabel(n, loc)`). */
export function useLoc(): { lang: Lang; t: Translate } {
  const lang = useContext(Ctx);
  const t = useT();
  return useMemo(() => ({ lang, t }), [lang, t]);
}
