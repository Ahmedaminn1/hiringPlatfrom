'use client';

import Link from 'next/link';
import { useActionState, useEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from 'react';
import { CV_ACCEPT, CV_NEEDED, EXPERIENCE_BANDS, OTHER_CATEGORY, readCvForm, type CvField, type CvReading } from '../../lib/cv-form';
import { GOVERNORATES } from '../../lib/governorates';
import { useLoc } from '../../lib/i18n/client';
import { CATEGORIES, CATEGORY_LABELS } from '../../lib/job-form';
import { numberLabel } from '../../lib/labels';
import { Icon } from '../icons';
import { MIcon } from '../material-icons';
import { trackPixel } from '../meta-pixel';
import { PhoneInput } from '../phone-input';
import { cvAction, type CvState } from './actions';
import { TurnstileBox } from './turnstile';

const EMPTY: CvReading = { values: {}, file: null, problems: Object.fromEntries(CV_NEEDED.map((f) => [f, ''])) };

export function CvForm({ siteKey }: { siteKey?: string }) {
  const loc = useLoc();
  const { t } = loc;
  // `plain` is the answer when the form is sent before the page's script has loaded; `answer` when the script sends it.
  const [plain, action] = useActionState<CvState, FormData>(cvAction, {});
  const [answer, setAnswer] = useState<CvState | null>(null);
  const [pending, start] = useTransition();
  const [reading, setReading] = useState(EMPTY);
  const [tried, setTried] = useState(false);
  const [round, setRound] = useState(0);
  const [over, setOver] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const done = useRef<HTMLDivElement>(null);
  const state = answer ?? plain;
  const sent = state.sent;

  useEffect(() => {
    if (!sent) return;
    trackPixel('Lead');
    done.current?.focus();
    done.current?.scrollIntoView({ block: 'center' });
  }, [sent]);

  // A file or words the browser kept from before (back, reload) count too.
  useEffect(() => {
    if (form.current) setReading(readCvForm(new FormData(form.current)));
  }, []);

  if (sent)
    return (
      <div className="cvp-done" ref={done} tabIndex={-1} role="status">
        <span className="cvp-tick">
          <MIcon name="check" size={40} />
        </span>
        <h2>{t('وصلنا الـ CV يا {name}', { name: sent.name })}</h2>
        <p>
          {t('هنراجعه، وأول ما نلاقي وظيفة تناسبك هنكلمك على الرقم ده:')} <bdi dir="ltr">{sent.phone}</bdi>
        </p>
        <p>{t('وفي الوقت ده، شوف الوظايف المفتوحة وقدم على اللي يعجبك بنفسك.')}</p>
        <Link href="/jobs" className="button">
          {t('شوف الوظايف المفتوحة')}
        </Link>
      </div>
    );

  const other = reading.values.category === OTHER_CATEGORY;
  const needed: CvField[] = other ? [...CV_NEEDED, 'category_other'] : CV_NEEDED;
  const missing = needed.filter((f) => reading.problems[f] !== undefined).length;
  const percent = Math.round(((needed.length - missing) / needed.length) * 100);
  const said = (f: CvField): string | undefined => {
    if (state.field === f && state.error) return state.error;
    const own = reading.problems[f];
    return tried && own ? t(own) : undefined;
  };
  const read = () => {
    if (form.current) setReading(readCvForm(new FormData(form.current)));
    // What the server said was about what stood there before.
    if (state.field) setAnswer({});
  };
  const marks = (f: CvField) => ({ 'aria-invalid': said(f) ? true : undefined, 'aria-describedby': said(f) ? `${f}-problem` : undefined });

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const now = readCvForm(data);
    setReading(now);
    setTried(true);
    const [first] = Object.keys(now.problems);
    if (first) {
      e.currentTarget.querySelector<HTMLElement>(`#cv-${first}`)?.focus();
      return;
    }
    setAnswer({});
    start(async () => {
      let next: CvState;
      try {
        next = await cvAction({}, data);
      } catch {
        // The connection dropped on the way. What was filled in is still there.
        next = { error: t('النت قطع وإحنا بنبعت. جرب تاني.') };
      }
      start(() => {
        setAnswer(next);
        // An answer from the bot check works once.
        if (!next.sent) setRound((n) => n + 1);
      });
    });
  };

  const file = reading.file;
  return (
    <form ref={form} action={action} onSubmit={send} onChange={read} className="cvp-form" noValidate aria-labelledby="cv-form-title">
      <div hidden aria-hidden="true">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="cvp-form-head">
        <div>
          <h2 id="cv-form-title">{t('قدم في دقيقتين')}</h2>
          <p>{t('ارفع الـ CV وكمل بياناتك وخلاص.')}</p>
        </div>
        <span className="cvp-time">
          <Icon name="clock" />
          {t('حوالي دقيقتين')}
        </span>
      </div>
      <div className="cvp-progress" aria-hidden="true">
        <span className="cvp-bar">
          <i style={{ inlineSize: `${percent}%` }} />
        </span>
        <span>{percent === 100 ? t('جاهز للإرسال') : t('{n}٪ مكتمل', { n: percent })}</span>
      </div>

      <div className="cvp-part" data-required="">
        <p className="q cvp-step" id="cv-step">
          <span className="cvp-n">{numberLabel(1, loc)}</span>
          {t('السيرة الذاتية (CV)')}
        </p>
        <div
          className="cvp-drop"
          data-over={over || undefined}
          data-full={file ? '' : undefined}
          data-wrong={said('file') ? '' : undefined}
          onDragEnter={() => setOver(true)}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false);
          }}
          onDrop={() => setOver(false)}
        >
          <input
            id="cv-file"
            ref={picker}
            type="file"
            name="file"
            accept={CV_ACCEPT}
            aria-labelledby="cv-step"
            aria-describedby={said('file') ? 'file-problem' : 'cv-hint'}
            aria-invalid={said('file') ? true : undefined}
          />
          {file ? (
            <>
              <span className="cvp-ext" dir="ltr">
                {file.name.split('.').pop()?.slice(0, 4).toUpperCase()}
              </span>
              <span className="cvp-file">
                <bdi>{file.name}</bdi>
                <span>
                  {reading.problems.file ? null : <MIcon name="check" size={16} />}
                  {file.size < 1024 * 1024
                    ? t('{n} كيلوبايت', { n: numberLabel(Math.max(1, Math.round(file.size / 1024)), loc) })
                    : t('{n} ميجا', { n: numberLabel(Math.round((file.size / 1024 / 1024) * 10) / 10, loc) })}
                </span>
              </span>
              <button
                type="button"
                className="cvp-remove"
                onClick={() => {
                  if (picker.current) picker.current.value = '';
                  read();
                  picker.current?.focus();
                }}
              >
                {t('شيل الملف')}
              </button>
            </>
          ) : (
            <>
              <span className="cvp-up">
                <MIcon name="upload_file" size={28} />
              </span>
              <span className="cvp-drop-words">
                <strong className="cvp-mouse">
                  {t('اسحب الـ CV هنا، أو')} <u>{t('اختاره من جهازك')}</u>
                </strong>
                <strong className="cvp-touch">
                  <u>{t('اختار الـ CV من موبايلك')}</u>
                </strong>
                <span id="cv-hint">{t('PDF أو Word أو صورة، لحد 5 ميجا')}</span>
              </span>
            </>
          )}
        </div>
        <Problem of="file" text={said('file')} />
        <details className="cvp-link">
          <summary>
            <span>{t('مفيش ملف CV معاك؟')}</span> <u>{t('ضيف لينك LinkedIn أو أعمالك بداله')}</u>
          </summary>
          <input
            type="url"
            name="link"
            dir="ltr"
            maxLength={300}
            autoComplete="url"
            aria-label={t('لينك LinkedIn أو أعمالك')}
            placeholder="https://linkedin.com/in/your-name"
          />
        </details>
      </div>

      <div className="cvp-part">
        <p className="q cvp-step">
          <span className="cvp-n">{numberLabel(2, loc)}</span>
          {t('بياناتك')}
        </p>
        <div className="fields cvp-fields">
          <Field>
            <label htmlFor="cv-full_name">{t('الاسم بالكامل')}</label>
            <input
              id="cv-full_name"
              name="full_name"
              type="text"
              maxLength={120}
              required
              autoComplete="name"
              placeholder={t('مثال: مريم حسن')}
              {...marks('full_name')}
            />
            <Problem of="full_name" text={said('full_name')} />
          </Field>
          <Field>
            <label htmlFor="cv-phone">{t('الموبايل / واتساب')}</label>
            <PhoneInput id="cv-phone" required placeholder="0100 123 4567" {...marks('phone')} />
            <Problem of="phone" text={said('phone')} />
          </Field>
          <Field wide>
            <label htmlFor="cv-email">{t('الإيميل')}</label>
            <input
              id="cv-email"
              name="email"
              type="email"
              dir="ltr"
              maxLength={254}
              required
              autoComplete="email"
              placeholder="you@example.com"
              {...marks('email')}
            />
            <Problem of="email" text={said('email')} />
          </Field>
          <Field wide>
            <label htmlFor="cv-category">{t('المجال اللي عايز تشتغل فيه')}</label>
            <select id="cv-category" name="category" required defaultValue="" {...marks('category')}>
              <option value="">{t('اختار المجال')}</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {t(CATEGORY_LABELS[c]!)}
                </option>
              ))}
              <option value={OTHER_CATEGORY}>{t('تخصص تاني')}</option>
            </select>
            <Problem of="category" text={said('category')} />
          </Field>
          {/* Always in the page and shown by cv.css, so it can be filled in before the script loads. */}
          <div className="wide cvp-other">
            <label htmlFor="cv-category_other">{t('اكتب تخصصك')}</label>
            <input
              id="cv-category_other"
              name="category_other"
              type="text"
              maxLength={80}
              required={other}
              autoComplete="organization-title"
              placeholder={t('مثال: مصمم ديكور')}
              {...marks('category_other')}
            />
            <Problem of="category_other" text={said('category_other')} />
          </div>
          <Field wide>
            <label htmlFor="cv-governorate">{t('المحافظة')}</label>
            <select id="cv-governorate" name="governorate" required defaultValue="" {...marks('governorate')}>
              <option value="">{t('اختار المحافظة')}</option>
              {GOVERNORATES.map((g) => (
                <option key={g} value={g}>
                  {t(g)}
                </option>
              ))}
            </select>
            <Problem of="governorate" text={said('governorate')} />
          </Field>
          <Field>
            <label htmlFor="cv-experience">{t('الخبرة (اختياري)')}</label>
            <select id="cv-experience" name="experience" defaultValue="">
              <option value="">{t('اختار')}</option>
              {Object.entries(EXPERIENCE_BANDS).map(([value, label]) => (
                <option key={value} value={value}>
                  {t(label)}
                </option>
              ))}
            </select>
          </Field>
          <Field>
            <label htmlFor="cv-expected_salary">{t('المرتب المتوقع في الشهر (اختياري)')}</label>
            <input
              id="cv-expected_salary"
              name="expected_salary"
              type="text"
              inputMode="numeric"
              maxLength={12}
              autoComplete="off"
              placeholder={t('بالجنيه، مثال: 9000')}
              {...marks('expected_salary')}
            />
            <Problem of="expected_salary" text={said('expected_salary')} />
          </Field>
          <Field wide>
            <label htmlFor="cv-message">{t('في حاجة تحب نعرفها؟ (اختياري)')}</label>
            <textarea
              id="cv-message"
              name="message"
              rows={3}
              maxLength={2000}
              placeholder={t('سطر عنك، أو الشغل اللي بتدور عليه، أو مواعيدك')}
            />
          </Field>
        </div>
        <label className="cvp-consent">
          <input id="cv-consent" type="checkbox" name="consent" required {...marks('consent')} />
          <span>{t('أوافق إن وظفني تحتفظ ببياناتي وملف الـ CV، وتكلمني لما تلاقي شغل يناسبني دلوقتي أو بعدين.')}</span>
        </label>
        <Problem of="consent" text={said('consent')} />
      </div>

      {siteKey ? <TurnstileBox key={round} siteKey={siteKey} /> : null}
      {state.error && !state.field ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}
      <div className="cvp-foot">
        <p>
          <MIcon name="lock" size={18} />
          <span>
            {t('بياناتك بتوصل لفريق وظفني بس.')} <Link href="/privacy">{t('سياسة الخصوصية')}</Link>
          </span>
        </p>
        <button className="button cvp-send" type="submit" disabled={pending}>
          <span>{pending ? t('بنبعت…') : t('ابعت الـ CV')}</span>
          <MIcon name="arrow_back" size={20} className="turns" />
        </button>
      </div>
    </form>
  );
}

function Field({ wide, children }: { wide?: boolean; children: ReactNode }) {
  return <div className={wide ? 'wide' : undefined}>{children}</div>;
}

function Problem({ of, text }: { of: CvField; text?: string }) {
  return text ? (
    <p className="cvp-problem" id={`${of}-problem`}>
      {text}
    </p>
  ) : null;
}
