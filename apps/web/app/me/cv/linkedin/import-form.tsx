'use client';

import { useActionState } from 'react';
import { useT } from '../../../../lib/i18n/client';
import { applyImportAction, readExportAction, type ApplyState, type ReadState } from './actions';

const monthText = (m: string) => m.replace('-', '/');

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="li-group">
      <legend>{title}</legend>
      <ul>{children}</ul>
    </fieldset>
  );
}

export function ImportForm() {
  const t = useT();
  const [read, readAction, reading] = useActionState<ReadState, FormData>(readExportAction, {});
  const [apply, applyAction, applying] = useActionState<ApplyState, FormData>(applyImportAction, {});
  const found = read.found;
  if (found) {
    return (
      <form action={applyAction} className="li-review">
        <input type="hidden" name="data" value={JSON.stringify(found)} />
        <p className="font-body text-body-md text-light-on-surface-variant">
          {t('دي اللي لقيناها في ملفك. شيل علامة اللي مش عايزه يتضاف لملفك على وظفني.')}
        </p>
        {found.experiences.length > 0 ? (
          <Group title={t('الخبرات العملية')}>
            {found.experiences.map((e, i) => (
              <li key={`e${i}`}>
                <label>
                  <input type="checkbox" name="pick" value={`e:${i}`} defaultChecked />
                  <span>
                    <strong>{e.title}</strong> — {e.company}
                    <small>
                      {monthText(e.from)} — {e.to ? monthText(e.to) : t('لحد دلوقتي')}
                    </small>
                  </span>
                </label>
              </li>
            ))}
          </Group>
        ) : null}
        {found.education.length > 0 ? (
          <Group title={t('التعليم')}>
            {found.education.map((e, i) => (
              <li key={`d${i}`}>
                <label>
                  <input type="checkbox" name="pick" value={`d:${i}`} defaultChecked />
                  <span>
                    <strong>{e.degree}</strong> — {e.school}
                    <small>{e.year}</small>
                  </span>
                </label>
              </li>
            ))}
          </Group>
        ) : null}
        {found.skills.length > 0 ? (
          <Group title={t('المهارات')}>
            {found.skills.map((e, i) => (
              <li key={`s${i}`} className="li-skill">
                <label>
                  <input type="checkbox" name="pick" value={`s:${i}`} defaultChecked />
                  <span>{e.name}</span>
                </label>
              </li>
            ))}
          </Group>
        ) : null}
        {apply.error ? (
          <p className="error" role="alert">
            {apply.error}
          </p>
        ) : null}
        <div className="li-actions">
          <button type="submit" className="button" disabled={applying}>
            {applying ? t('بنضيف…') : t('ضيفهم لملفي واعمل الـ CV')}
          </button>
          <a href="/me/cv/linkedin">{t('ارفع ملف تاني')}</a>
        </div>
      </form>
    );
  }
  return (
    <form action={readAction} className="form" encType="multipart/form-data">
      <label htmlFor="li-files">{t('ملف اللينكدإن (ZIP أو CSV)')}</label>
      <input id="li-files" name="files" type="file" accept=".zip,.csv,application/zip,text/csv" multiple required />
      {read.error ? (
        <p className="error" role="alert">
          {read.error}
        </p>
      ) : null}
      <button type="submit" className="button" disabled={reading}>
        {reading ? t('بنقرا الملف…') : t('اقرا الملف')}
      </button>
    </form>
  );
}
