import { GROUPED } from '../../../lib/admin-team';

/** The dashboard as a table: a line per section, seeing in one column and doing in the other. */
export function Matrix({ t, picked }: { t: (s: string) => string; picked: string[] }) {
  const box = (key: string, label: string, seeing = false) => (
    <label key={key} className={seeing ? 'perm-see' : undefined}>
      <input type="checkbox" name="permissions" value={key} defaultChecked={picked.includes(key)} />
      <span>{t(label)}</span>
    </label>
  );
  return (
    <div className="team-matrix">
      <div className="perm-row perm-head" aria-hidden="true">
        <span>{t('الصفحة')}</span>
        <span>{t('يشوف')}</span>
        <span>{t('يتصرف')}</span>
      </div>
      {GROUPED.map((g) => (
        <div key={g.title}>
          <p className="perm-group">{t(g.title)}</p>
          {g.sections.map((s) => {
            const [see, ...acts] = s.boxes;
            return (
              <div key={s.name} className="perm-row" role="group" aria-label={t(s.name)}>
                <span className="perm-name">
                  <b>{t(s.name)}</b>
                  <small>{t(s.hint)}</small>
                </span>
                {see ? box(see.key, see.label, true) : <span />}
                <span className="perm-acts">{acts.map((b) => box(b.key, b.label))}</span>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
