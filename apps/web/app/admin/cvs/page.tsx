import Link from 'next/link';
import { loadForAdmin } from '../../../lib/admin-page';
import { EXPERIENCE_BANDS, OTHER_CATEGORY } from '../../../lib/cv-form';
import { CV_LEAD_FILTERS, CV_LEAD_STATUS, getCvLeads, type CvLead, type CvLeadQuery, type CvLeadStatus } from '../../../lib/cv-leads';
import { GOVERNORATES } from '../../../lib/governorates';
import { msg } from '../../../lib/i18n/lang';
import { getLangAndT } from '../../../lib/i18n/server';
import { CATEGORIES, CATEGORY_LABELS } from '../../../lib/job-form';
import { dateTimeLabel, numberLabel } from '../../../lib/labels';
import { Icon } from '../../icons';
import { MIcon } from '../../material-icons';
import { OwnText } from '../../own-text';
import { Chip } from '../../status-chip';
import { Outcome } from '../outcome';
import { deleteAction, markAction } from './actions';
import './cvs.css';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('السير الذاتية — وظفني'), robots: { index: false, follow: false } };
}

const HERE = '/admin/cvs';
const TONE = { new: 'new', contacted: 'good', unsuitable: 'neutral' } as const;
const STATUSES = Object.keys(CV_LEAD_STATUS) as CvLeadStatus[];
const DONE: Record<string, string> = { marked: msg('الحالة اتغيرت.'), deleted: msg('بياناته وملفه اتمسحوا.') };

export default async function CvLeads({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === 'string' ? sp[k].trim().slice(0, 300) : '');
  const filters: CvLeadQuery = Object.fromEntries(CV_LEAD_FILTERS.map((k) => [k, one(k)]).filter(([, v]) => v));
  const filtered = Object.keys(filters).length > 0;
  const cursor = one('cursor');
  const page = await loadForAdmin(HERE, (tk) => getCvLeads({ ...filters, cursor }, tk));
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
      <form action={HERE} method="get" className="cvs-filters" role="search" aria-label={t('دور في السير الذاتية')}>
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
        <button type="submit" className="button">
          {t('دور')}
        </button>
      </form>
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
          <ul className="cvs-list">
            {page.items.map((lead) => (
              <Lead key={lead.id} lead={lead} back={back} />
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

async function Lead({ lead, back }: { lead: CvLead; back: string }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const field = lead.category ? t(CATEGORY_LABELS[lead.category] ?? lead.category) : lead.category_other;
  const facts: [string, string | null][] = [
    [t('المجال'), field ?? t('تخصص تاني')],
    [t('المحافظة'), t(lead.governorate)],
    [t('الخبرة'), lead.experience ? t(EXPERIENCE_BANDS[lead.experience] ?? lead.experience) : null],
    [t('المرتب المتوقع'), lead.expected_salary ? t('{n} جنيه', { n: numberLabel(lead.expected_salary, loc) }) : null],
  ];
  return (
    <li className="cvs-lead">
      <div className="cvs-who">
        <h2>
          <bdi>{lead.full_name}</bdi>
          <Chip tone={TONE[lead.status]}>{t(CV_LEAD_STATUS[lead.status])}</Chip>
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
        <form action={markAction} className="cvs-mark">
          <input type="hidden" name="id" value={lead.id} />
          <input type="hidden" name="back" value={back} />
          {STATUSES.filter((s) => s !== lead.status).map((s) => (
            <button key={s} className="button secondary" type="submit" name="status" value={s}>
              {t(CV_LEAD_STATUS[s])}
            </button>
          ))}
        </form>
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
      </div>
    </li>
  );
}
