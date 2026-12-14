import { cookies } from 'next/headers';
import { EN } from './en';
import { isLang, LANG_COOKIE, translator, type Lang, type Translate } from './lang';

export async function getLang(): Promise<Lang> {
  const v = (await cookies()).get(LANG_COOKIE)?.value;
  return isLang(v) ? v : 'ar';
}

/** For pages, layouts and server actions: `const t = await getT(); t('…')`. */
export async function getT(): Promise<Translate> {
  return translator(await getLang(), EN);
}

export async function getLangAndT(): Promise<{ lang: Lang; t: Translate }> {
  const lang = await getLang();
  return { lang, t: translator(lang, EN) };
}
