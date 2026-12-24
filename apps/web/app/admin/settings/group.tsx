import { getLangAndT } from '../../../lib/i18n/server';
import { numberLabel, SETTING_LABELS, type SettingField } from '../../../lib/labels';
import { saveSettingsAction } from './actions';

/** Settings that are saved with one button. A setting the API does not know yet is left out. */
export async function SettingsGroup({
  id,
  title,
  fields,
  values,
  here,
}: {
  id: string;
  title: string;
  fields: SettingField[];
  values: Record<string, unknown>;
  here: string;
}) {
  const loc = await getLangAndT();
  const { t } = loc;
  return (
    <section aria-labelledby={id} className="adm-section">
      <h2 id={id} className="font-title text-title-lg text-light-on-surface">
        {title}
      </h2>
      <form action={saveSettingsAction} className="form">
        <input type="hidden" name="here" value={here} />
        <div className="plan-fields">
          {fields.map(([key, min, max]) => {
            const value = values[key];
            if (typeof value !== 'number') return null;
            return (
              <div key={key}>
                <label htmlFor={key}>{t(SETTING_LABELS[key] ?? key)}</label>
                <input type="hidden" name={`was:${key}`} value={value} />
                <input
                  id={key}
                  name={key}
                  type="number"
                  inputMode="numeric"
                  min={min}
                  max={max}
                  defaultValue={value}
                  required
                  aria-describedby={`${key}-range`}
                />
                <p id={`${key}-range`} className="font-body text-body-sm text-light-on-surface-variant">
                  {t('من {min} لـ {max}', { min: numberLabel(min, loc), max: numberLabel(max, loc) })}
                </p>
              </div>
            );
          })}
        </div>
        <button className="button" type="submit">
          {t('احفظ')}
        </button>
      </form>
    </section>
  );
}
