import { cookies } from 'next/headers';
import Link from 'next/link';
import { loadForAdmin } from '../../../lib/admin-page';
import { adminMe, can } from '../../../lib/admin-me';
import { EXPERIENCE_BANDS, OTHER_CATEGORY } from '../../../lib/cv-form';
import { CV_LEAD_FILTERS, CV_LEAD_STATUS, getCvLeads, type CvLead, type CvLeadQuery, type CvLeadStatus } from '../../../lib/cv-leads';
import { GOVERNORATES } from '../../../lib/governorates';
import { msg } from '../../../lib/i18n/lang';
import { getLangAndT } from '../../../lib/i18n/server';
import { CATEGORIES, CATEGORY_LABELS } from '../../../lib/job-form';
import { dateTimeLabel, dayAndClock, isoToCairoLocal, numberLabel } from '../../../lib/labels';
import { Icon } from '../../icons';
import { MIcon } from '../../material-icons';
import { OwnText } from '../../own-text';
import { Chip } from '../../status-chip';
import { Outcome } from '../outcome';
import { deleteAction, markAction } from './actions';
import { AutoSearch } from './auto-search';
import './cvs.css';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('السير الذاتية — وظفني'), robots: { index: false, follow: false } };
}

const HERE = '/admin/cvs';
const TONE = {
  new: 'new',
  contacted: 'warn',
  suitable: 'good',
  interview: 'new',
  no_show: 'bad',
  no_answer: 'warn',
  hired: 'good',
  unsuitable: 'bad',
  custom: 'neutral',
} as const;
/** The stages that need nothing but a press, in the order they are offered. */
const QUICK: CvLeadStatus[] = ['suitable', 'unsuitable', 'no_answer', 'no_show', 'hired', 'contacted', 'new'];
const STATUSES = Object.keys(CV_LEAD_STATUS) as CvLeadStatus[];
const DONE: Record<string, string> = {
  marked: msg('الحالة اتغيرت.'),
  deleted: msg('بياناته وملفه اتمسحوا.'),
  noted: msg('الملاحظة اتحفظت.'),
};

export default async function CvLeads({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === 'string' ? sp[k].trim().slice(0, 300) : '');
  const filters: CvLeadQuery = Object.fromEntries(CV_LEAD_FILTERS.map((k) => [k, one(k)]).filter(([, v]) => v));
  const filtered = Object.keys(filters).length > 0;
  const cursor = one('cursor');
  const page = await loadForAdmin(HERE, (tk) => getCvLeads({ ...filters, cursor }, tk));
  const doneBy = (await cookies()).get('cv_done_by')?.value ?? '';
  const address = (extra: Record<string, string>) => {
    const qs = new URLSearchParams({ ...(filters as Record<string, string>), ...extra });
    return qs.size ? `${HERE}?${qs}` : HERE;
  };
  const back = new URLSearchParams({ ...(filters as Record<string, string>), ...(cursor ? { cursor } : {}) }).toString();
  return (
    <main className="stitch adm-page cvs">
      <header className="adm-head area-band">
        <div className="adm-stack">
          <h1 className="font-headline text-headline-lg text-light-on-surface">{t('السير الذاتية')}</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">{t('اللي سابوا الـ CV من صفحة «سيب الـ CV»')}</p>
        </div>
        <Link href="/cv" className="cvs-open rounded-md">
          {t('افتح صفحة الـ CV')}
        </Link>
      </header>
      <AutoSearch action={HERE} label={t('دور في السير الذاتية')}>
        <div className="cvs-q">
          <label htmlFor="q">{t('الاسم أو الموبايل أو الإيميل')}</label>
          <input id="q" name="q" type="search" defaultValue={filters.q} maxLength={100} autoComplete="off" />
        </div>
        <Choice name="category" label={t('المجال')} value={filters.category} all={t('الكل')}>
          {[...CATEGORIES.map((c): [string, string] => [c, t(CATEGORY_LABELS[c]!)]), [OTHER_CATEGORY, t('تخصص تاني')]]}
        </Choice>
        <Choice name="governorate" label={t('المحافظة')} value={filters.governorate} all={t('الكل')}>
          {GOVERNORATES.map((g) => [g, t(g)])}
        </Choice>
        <Choice name="experience" label={t('الخبرة')} value={filters.experience} all={t('الكل')}>
          {Object.entries(EXPERIENCE_BANDS).map(([k, v]) => [k, t(v)])}
        </Choice>
        <Choice name="status" label={t('الحالة')} value={filters.status} all={t('الكل')}>
          {STATUSES.map((s) => [s, t(CV_LEAD_STATUS[s])])}
        </Choice>
        <noscript>
          <button type="submit" className="button">
            {t('دور')}
          </button>
        </noscript>
      </AutoSearch>
      <Outcome sp={sp} done={t(DONE[one('done')] ?? '')} />
      {!page ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمل السير الذاتية دلوقتي. جرب تاني.')}
        </p>
      ) : page.items.length === 0 ? (
        <p className="cvs-found">
          {cursor
            ? t('مفيش أقدم من كده.')
            : filtered
              ? t('مفيش حد بالمواصفات دي. جرب تشيل فلتر.')
              : t('لسه محدش ساب الـ CV. ابعت لينك الصفحة للناس، أو حطه في إعلان على فيسبوك.')}
          {cursor ? <Link href={address({})}>{t('ارجع للأحدث')}</Link> : filtered ? <Link href={HERE}>{t('شيل الفلاتر')}</Link> : null}
        </p>
      ) : (
        <>
          <p className="cvs-found">
            {filtered
              ? t('{n} بالمواصفات دي', { n: numberLabel(page.total, loc) })
              : t('{n} في القايمة، منهم {new} جديد', { n: numberLabel(page.total, loc), new: numberLabel(page.new_total, loc) })}
            {filtered ? <Link href={HERE}>{t('شيل الفلاتر')}</Link> : null}
          </p>
          <datalist id="cvs-stages">
            {(page.stage_labels ?? []).map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
          <ul className="cvs-list">
            {page.items.map((lead) => (
              <Lead key={lead.id} lead={lead} back={back} doneBy={doneBy} />
            ))}
          </ul>
          {cursor || page.next_cursor ? (
            <nav className="cvs-pages" aria-label={t('الصفحات')}>
              {cursor ? <Link href={address({})}>{t('ارجع للأحدث')}</Link> : <span />}
              {page.next_cursor ? (
                <Link href={address({ cursor: page.next_cursor })} className="button secondary">
                  {t('اعرض الأقدم')}
                </Link>
              ) : null}
            </nav>
          ) : null}
        </>
      )}
    </main>
  );
}

function Choice({
  name,
  label,
  value,
  all,
  children,
}: {
  name: string;
  label: string;
  value?: string;
  all: string;
  children: [string, string][];
}) {
  return (
    <div>
      <label htmlFor={name}>{label}</label>
      <select id={name} name={name} defaultValue={value ?? ''}>
        <option value="">{all}</option>
        {children.map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>
    </div>
  );
}

async function Lead({ lead, back, doneBy }: { lead: CvLead; back: string; doneBy: string }) {
  const me = await adminMe();
  const loc = await getLangAndT();
  const { t } = loc;
  const field = lead.category ? t(CATEGORY_LABELS[lead.category] ?? lead.category) : lead.category_other;
  const facts: [string, string | null][] = [
    [t('المجال'), field ?? t('تخصص تاني')],
    [t('المحافظة'), t(lead.governorate)],
    [t('الخبرة'), lead.experience ? t(EXPERIENCE_BANDS[lead.experience] ?? lead.experience) : null],
    [t('المرتب المتوقع'), lead.expected_salary ? t('{n} جنيه', { n: numberLabel(lead.expected_salary, loc) }) : null],
  ];
  const interview = lead.interview_at ? dayAndClock(lead.interview_at, loc) : null;
  const stage = lead.status === 'custom' && lead.stage_label ? lead.stage_label : t(CV_LEAD_STATUS[lead.status]);
  // Written to the person, so in Arabic whichever language the admin reads.
  const arabic = lead.interview_at ? dayAndClock(lead.interview_at) : null;
  const confirm = arabic ? `أهلا ${lead.full_name}، بنأكد معاك معاد المقابلة يوم ${arabic.day} الساعة ${arabic.clock}. فريق وظفني` : '';
  const steps = (lead.history ?? []).map((s) => {
    const at = dayAndClock(s.at, loc);
    const meeting = s.status === 'interview' && s.interview_at ? dayAndClock(s.interview_at, loc) : null;
    const what = !s.status ? t('عدّل الملاحظة') : s.status === 'custom' && s.stage_label ? s.stage_label : t(CV_LEAD_STATUS[s.status]);
    return { key: `${s.at}-${s.status}`, at: s.at, when: `${at.day} · ${at.clock}`, by: s.by, what, meeting };
  });
  const step = (s: (typeof steps)[number]) => (
    <>
      <b>
        <bdi>{s.what}</bdi>
        {s.meeting ? ` (${s.meeting.day} · ${s.meeting.clock})` : ''}
      </b>
      <span>
        <bdi>{t('بواسطة {name}', { name: s.by })}</bdi> · <time dateTime={s.at}>{s.when}</time>
      </span>
    </>
  );
  const who = (of: string) => (
    <>
      <label htmlFor={`by-${of}-${lead.id}`}>{t('اتعمل بواسطة')}</label>
      <input
        id={`by-${of}-${lead.id}`}
        name="done_by"
        type="text"
        required
        minLength={2}
        maxLength={60}
        autoComplete="off"
        placeholder={t('اكتب اسمك')}
        defaultValue={doneBy}
      />
    </>
  );
  const kept = (
    <>
      <input type="hidden" name="id" value={lead.id} />
      <input type="hidden" name="back" value={back} />
    </>
  );
  return (
    <li className="cvs-lead" data-stage={lead.status}>
      <div className="cvs-who">
        <h2>
          <bdi>{lead.full_name}</bdi>
          <Chip tone={TONE[lead.status]}>
            <bdi>{stage}</bdi>
          </Chip>
        </h2>
        <p className="cvs-when">{dateTimeLabel(lead.sent_at, loc)}</p>
        <ul className="cvs-contact">
          <li>
            <Icon name="phone" />
            <a dir="ltr" href={`tel:${lead.phone}`}>
              {lead.phone}
            </a>
          </li>
          <li>
            <Icon name="chat" />
            <a href={`https://wa.me/${lead.phone.slice(1)}`} target="_blank" rel="noopener noreferrer">
              {t('واتساب')}
            </a>
          </li>
          <li>
            <Icon name="mail" />
            <a dir="ltr" href={`mailto:${lead.email}`}>
              {lead.email}
            </a>
          </li>
        </ul>
        {lead.message ? <OwnText text={lead.message} className="cvs-said" /> : null}
        {interview ? (
          <p className="cvs-interview">
            <span>{t('المقابلة')}</span>
            <time dateTime={lead.interview_at!}>
              {interview.day} · {interview.clock}
            </time>
            {lead.status === 'interview' ? (
              <a
                href={`https://wa.me/${lead.phone.slice(1)}?text=${encodeURIComponent(confirm)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t('أكد المعاد على واتساب')}
              </a>
            ) : null}
          </p>
        ) : null}
        {lead.note ? (
          <p className="cvs-note">
            <bdi>{lead.note}</bdi>
          </p>
        ) : null}
        {steps[0] ? (
          <div className="cvs-history">
            <p>{step(steps[0])}</p>
            {steps.length > 1 ? (
              <details>
                <summary>{t('اللي قبل كده ({n})', { n: numberLabel(steps.length - 1, loc) })}</summary>
                <ol>
                  {steps.slice(1).map((s) => (
                    <li key={s.key}>{step(s)}</li>
                  ))}
                </ol>
              </details>
            ) : null}
          </div>
        ) : null}
      </div>
      <dl className="cvs-facts">
        {facts.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>
              <bdi>{v ?? '—'}</bdi>
            </dd>
          </div>
        ))}
      </dl>
      <div className="cvs-do">
        {lead.has_cv ? (
          <form action={`${HERE}/${lead.id}/file`} method="post">
            <button className="button" type="submit" aria-label={t('نزل الـ CV بتاع {name}', { name: lead.full_name })}>
              <MIcon name="description" size={20} />
              <span>{t('نزل الـ CV')}</span>
            </button>
          </form>
        ) : null}
        {lead.link ? (
          <a className="button secondary" href={lead.link} target="_blank" rel="noopener noreferrer nofollow">
            <MIcon name="link" size={20} />
            <span>{t('افتح اللينك')}</span>
          </a>
        ) : null}
        {can(me, 'cvs.manage') ? (
          <>
            <details className="cvs-stage">
              <summary>{lead.status === 'new' ? t('اتكلمنا معاه') : t('غيّر المرحلة')}</summary>
              <div>
                <form action={markAction}>
                  {/* Enter in a text box would press the first button of the form; a disabled one first stops that. */}
                  <button type="submit" disabled hidden />
                  {kept}
                  {who('stage')}
                  <div className="cvs-mark">
                    {QUICK.filter((s) => s !== lead.status).map((s) => (
                      <button key={s} className="button secondary" type="submit" name="status" value={s}>
                        {s === 'contacted' ? t('لسه بنفكر') : s === 'new' ? t('رجّعه جديد') : t(CV_LEAD_STATUS[s])}
                      </button>
                    ))}
                  </div>
                  <div className="cvs-step">
                    <label htmlFor={`at-${lead.id}`}>{t('معاد انترفيو اتحدد (بتوقيت القاهرة)')}</label>
                    <input
                      id={`at-${lead.id}`}
                      name="interview_at"
                      type="datetime-local"
                      dir="ltr"
                      defaultValue={lead.interview_at ? isoToCairoLocal(lead.interview_at) : ''}
                    />
                    <button className="button" type="submit" name="status" value="interview">
                      {t('حدد المعاد')}
                    </button>
                  </div>
                  <div className="cvs-step">
                    <label htmlFor={`stage-${lead.id}`}>{t('مرحلة تانية')}</label>
                    <input
                      id={`stage-${lead.id}`}
                      name="stage_label"
                      type="text"
                      list="cvs-stages"
                      maxLength={60}
                      autoComplete="off"
                      placeholder={t('مثلا: مستنيين ورقه')}
                      defaultValue={lead.stage_label ?? ''}
                    />
                    <button className="button secondary" type="submit" name="status" value="custom">
                      {t('احفظ المرحلة')}
                    </button>
                  </div>
                </form>
              </div>
            </details>
            <details className="cvs-stage">
              <summary>{lead.note ? t('عدّل الملاحظة') : t('ضيف ملاحظة')}</summary>
              <div>
                <form action={markAction}>
                  {kept}
                  {who('note')}
                  <label htmlFor={`note-${lead.id}`}>{t('ملاحظة للإدارة بس')}</label>
                  <textarea id={`note-${lead.id}`} name="note" rows={3} maxLength={500} defaultValue={lead.note ?? ''} />
                  <button className="button secondary" type="submit">
                    {t('احفظ الملاحظة')}
                  </button>
                </form>
              </div>
            </details>
          </>
        ) : null}
        {can(me, 'cvs.delete') ? (
          <details className="cvs-delete">
            <summary>{t('امسح بياناته')}</summary>
            <form action={deleteAction}>
              <input type="hidden" name="id" value={lead.id} />
              <input type="hidden" name="back" value={back} />
              <label>
                <input type="checkbox" name="confirm" required />
                <span>{t('متأكد؟ بياناته وملفه هيتمسحوا نهائيا')}</span>
              </label>
              <button className="button secondary danger" type="submit">
                {t('امسح')}
              </button>
            </form>
          </details>
        ) : null}
      </div>
    </li>
  );
}
