import { SiteLogo } from '../../site-logo';
import type { Fact } from '../../../lib/profile';
import { LINK_SITES, linksOf } from '../../../lib/profile-links';
import { getLangAndT } from '../../../lib/i18n/server';
import { factAction, saveLinkAction } from './actions';
import { MIcon } from '../../material-icons';
import { BTN, BTN_SMALL_DANGER, CARD_LG, ERROR, FIELD, GRID2, H2, INPUT, LABEL, NOTICE, SUB } from './edit-ui';

export async function LinksEdit({ facts, result }: { facts: Fact[]; result?: string }) {
  const { t } = await getLangAndT();
  const links = linksOf(facts);
  return (
    <section className={CARD_LG} id="links" aria-labelledby="links-h">
      <div className="flex flex-col gap-1">
        <h2 id="links-h" className={H2}>
          {t('اللينكات')}
        </h2>
        <p className={SUB}>{t('حط لينك حسابك على لينكدإن أو GitHub أو موقعك. بتظهر في ملفك وفي الـ CV، والشركة بتشوفها لما تتقدم.')}</p>
      </div>
      {result === 'saved' ? (
        <p className={NOTICE} role="status">
          {t('حفظنا اللينك.')}
        </p>
      ) : result ? (
        <p className={ERROR} role="alert">
          {t('اللينك مش مظبوط. لازم يبدأ بـ https، ولو اخترت موقع معين يكون اللينك عليه. (8 لينكات بالكتير)')}
        </p>
      ) : null}
      {links.length === 0 ? (
        <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-4 flex items-center gap-gutter-sm text-light-on-surface-variant">
          <MIcon name="link" size={24} />
          <span className="font-body text-body-md">{t('لسه مضفتش لينكات.')}</span>
        </div>
      ) : (
        <ul className="flex flex-col divide-y divide-light-outline-variant rounded-lg border border-light-outline-variant bg-light-surface-container-low">
          {links.map((l) => (
            <li key={l.id} className="px-gutter-md py-3 flex items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-sm min-w-0">
                <span className="inline-flex items-center gap-2 font-title text-title-md text-light-on-surface shrink-0">
                  <SiteLogo url={l.url} />
                  {t(LINK_SITES[l.site] as string)}
                </span>
                <a
                  className="font-body text-body-md text-light-primary truncate hover:underline"
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  dir="ltr"
                >
                  {l.text}
                </a>
              </div>
              <form action={factAction}>
                <input type="hidden" name="id" value={l.id} />
                <input type="hidden" name="tab" value="links" />
                <button className={BTN_SMALL_DANGER} type="submit" name="action" value="delete">
                  {t('امسحه')}
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
      <form action={saveLinkAction} data-enter-submit className="flex flex-col gap-gutter-md pt-2 border-t border-light-outline-variant/60">
        <div className={GRID2}>
          <div className={FIELD}>
            <label className={LABEL} htmlFor="link-site">
              {t('النوع')}
            </label>
            <select className={INPUT} id="link-site" name="site" defaultValue="linkedin">
              {Object.entries(LINK_SITES).map(([v, label]) => (
                <option key={v} value={v}>
                  {t(label)}
                </option>
              ))}
            </select>
          </div>
          <div className={FIELD}>
            <label className={LABEL} htmlFor="link-url">
              {t('اللينك')}
            </label>
            <input
              className={INPUT}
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
          </div>
        </div>
        <div className="flex justify-end">
          <button type="submit" className={BTN}>
            {t('ضيف اللينك')}
          </button>
        </div>
      </form>
    </section>
  );
}
