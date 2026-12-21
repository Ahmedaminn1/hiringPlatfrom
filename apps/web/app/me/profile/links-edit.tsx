import type { Fact } from '../../../lib/profile';
import { LINK_SITES, linksOf } from '../../../lib/profile-links';
import { getLangAndT } from '../../../lib/i18n/server';
import { factAction, saveLinkAction } from './actions';

export async function LinksEdit({ facts, result }: { facts: Fact[]; result?: string }) {
  const { t } = await getLangAndT();
  const links = linksOf(facts);
  return (
    <section className="panel" id="links" aria-labelledby="links-h">
      <h2 id="links-h">{t('اللينكات')}</h2>
      <p className="hint">{t('حط لينك حسابك على لينكدإن أو GitHub أو موقعك. بتظهر في ملفك وفي الـ CV، والشركة بتشوفها لما تتقدم.')}</p>
      {result === 'saved' ? (
        <p className="notice" role="status">
          {t('حفظنا اللينك.')}
        </p>
      ) : result ? (
        <p className="error" role="alert">
          {t('اللينك مش مظبوط. لازم يبدأ بـ https، ولو اخترت لينكدإن أو GitHub يكون على موقعه. (8 لينكات بالكتير)')}
        </p>
      ) : null}
      {links.length === 0 ? (
        <p className="hint empty">{t('لسه مضفتش لينكات.')}</p>
      ) : (
        <ul className="skill-list">
          {links.map((l) => (
            <li key={l.id}>
              <span>
                <strong>{t(LINK_SITES[l.site] as string)}</strong>{' '}
                <a href={l.url} target="_blank" rel="noopener noreferrer nofollow" dir="ltr">
                  {l.text}
                </a>
              </span>
              <form action={factAction} className="inline-form">
                <input type="hidden" name="id" value={l.id} />
                <input type="hidden" name="tab" value="links" />
                <button className="button secondary" type="submit" name="action" value="delete">
                  {t('امسحه')}
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
      <form action={saveLinkAction} className="form">
        <label htmlFor="link-site">{t('النوع')}</label>
        <select id="link-site" name="site" defaultValue="linkedin">
          {Object.entries(LINK_SITES).map(([v, label]) => (
            <option key={v} value={v}>
              {t(label)}
            </option>
          ))}
        </select>
        <label htmlFor="link-url">{t('اللينك')}</label>
        <input
          id="link-url"
          name="url"
          type="text"
          inputMode="url"
          dir="ltr"
          required
          maxLength={300}
          placeholder="linkedin.com/in/your-name"
          autoComplete="off"
        />
        <button type="submit" className="button">
          {t('ضيف اللينك')}
        </button>
      </form>
    </section>
  );
}
