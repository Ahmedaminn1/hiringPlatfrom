import type { Metadata } from 'next';
import Link from 'next/link';
import { ApiError } from '../../lib/api';
import { getLangAndT } from '../../lib/i18n/server';
import { msg } from '../../lib/i18n/lang';
import { CATEGORIES } from '../../lib/job-form';
import { numberLabel } from '../../lib/labels';
import { hiringNow, type HiringCompany } from '../../lib/published-jobs';
import { CategoryIcon } from '../category-icons';
import { MIcon, type MIconName } from '../material-icons';
import { ApplyBar } from './apply-bar';
import { CvForm } from './cv-form';
import './cv.css';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getLangAndT();
  const title = t('سيب الـ CV عندنا — وظفني');
  const description = t('ارفع الـ CV وكام معلومة عنك في دقيقتين، من غير حساب. أول ما تظهر وظيفة تناسبك هنكلمك.');
  return { title, description, openGraph: { title, description, type: 'website' } };
}

const REASONS: [MIconName, string, string][] = [
  ['bolt', msg('دقيقتين بس'), msg('ارفع الـ CV واكتب بياناتك. من غير حساب ومن غير باسورد.')],
  ['verified', msg('وظايف متراجعة'), msg('كل وظيفة على وظفني بنراجعها قبل ما تتنشر.')],
  ['lock', msg('بياناتك مش بتتوزع'), msg('فريق وظفني بس اللي بيشوف الـ CV، ومش هيروح لشركة من غير ما نسألك.')],
  ['school', msg('لكل الخبرات'), msg('طالب، أو لسه متخرج، أو عندك سنين خبرة. ابعت.')],
];

const STEPS: [string, string][] = [
  [msg('ابعت'), msg('ارفع الـ CV واكتب بياناتك.')],
  [msg('نراجعه'), msg('فريقنا بيقرا الـ CV ويشوف إيه يناسبك من الوظايف المفتوحة.')],
  [msg('نكلمك'), msg('لو فيه وظيفة مناسبة، هنكلمك على الموبايل أو الواتساب ونسألك لو مهتم.')],
  [msg('تقابل الشركة'), msg('لو وافقت، بنوصلك بالشركة وتتفقوا على ميعاد المقابلة.')],
];

const QUESTIONS: [string, string, { href: string; label: string }?][] = [
  [msg('مفيش وظيفة في مجالي دلوقتي. أسيب الـ CV برضه؟'), msg('أيوه. الـ CV بيفضل عندنا، ولما تيجي وظيفة في مجالك هنكلمك.')],
  [msg('أرفع أنهي نوع ملف؟'), msg('PDF أو Word، أو صورة واضحة للـ CV، لحد 5 ميجا. ولو مفيش ملف، ابعت لينك LinkedIn أو أعمالك.')],
  [
    msg('أنا طالب أو لسه متخرج، ينفع؟'),
    msg('ينفع. اختار «طالب أو لسه متخرج» في الخبرة، وبص كمان على التدريب المدفوع.'),
    { href: '/internships', label: msg('شوف التدريبات') },
  ],
  [msg('بعت قبل كده وعايز أغير بياناتي؟'), msg('ابعت تاني بنفس الموبايل ونفس الإيميل، والجديد هياخد مكان القديم.')],
  [
    msg('مين بيشوف بياناتي؟'),
    msg('فريق وظفني بس. ولو وظيفة ناسبتك، هنسألك قبل ما نبعت الـ CV للشركة.'),
    { href: '/privacy', label: msg('سياسة الخصوصية') },
  ],
];

/** Who is hiring now. The page works without it: the parts that show it are left out. */
async function hiring(): Promise<{ jobs: number; companies: HiringCompany[] }> {
  try {
    return await hiringNow();
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    console.error(JSON.stringify({ event: 'cv_page_jobs_load_failed', reason: e.message, status: e.status }));
    return { jobs: 0, companies: [] };
  }
}

const companyPage = (c: HiringCompany) => `/jobs/${encodeURIComponent(c.job.slug)}/company`;

function Mark({ company, size }: { company: HiringCompany; size: number }) {
  return company.hasLogo ? (
    <img src={`/logo/${company.job.id}`} alt="" width={size} height={size} loading="lazy" className="cvp-logo" />
  ) : (
    <span className="cvp-logo letter" aria-hidden="true">
      {company.name.trim().charAt(0)}
    </span>
  );
}

export default async function CvPage() {
  const loc = await getLangAndT();
  const { t } = loc;
  const { jobs, companies } = await hiring();
  const shown = companies.slice(0, 6);
  // One or two of something is no news, so a figure shows from three up; past ten the word after it is singular.
  const facts = (
    [
      [jobs, jobs > 10 ? t('وظيفة مفتوحة دلوقتي') : t('وظايف مفتوحة دلوقتي')],
      [companies.length, companies.length > 10 ? t('شركة بتوظف') : t('شركات بتوظف')],
      [CATEGORIES.length, t('مجال تختار منهم')],
    ] as [number, string][]
  ).filter(([n]) => n > 2);
  return (
    <main className="stitch cvp flex-1">
      <section className="pro-hero cvp-hero" id="apply">
        <div className="pro-wrap cvp-grid">
          <div className="cvp-intro">
            <p className="pro-eyebrow">
              <MIcon name="upload_file" size={18} />
              <span>{t('من غير حساب ولا باسورد')}</span>
            </p>
            <h1>{t('سيب الـ CV عندنا')}</h1>
            <p className="cvp-sub">{t('وإحنا ندورلك على شغل يناسبك.')}</p>
            <p className="pro-lead">{t('ارفع الـ CV وكام معلومة عنك. فريقنا بيراجعه، وأول ما تظهر وظيفة تناسبك هنكلمك.')}</p>
            {jobs > 2 ? (
              <dl className="cvp-facts">
                {facts.map(([n, label]) => (
                  <div key={label}>
                    <dd>{numberLabel(n, loc)}</dd>
                    <dt>{label}</dt>
                  </div>
                ))}
              </dl>
            ) : null}
            {shown.length > 0 ? (
              <div className="cvp-strip">
                <p>{t('شركات بتوظف على وظفني دلوقتي')}</p>
                <ul>
                  {shown.map((c) => (
                    <li key={c.name}>
                      <Link href={companyPage(c)} aria-label={c.name} title={c.name}>
                        <Mark company={c} size={48} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            <p className="cvp-alt">
              {t('عايز تقدم على وظيفة معينة؟')} <Link href="/jobs">{t('شوف الوظايف المفتوحة')}</Link>
            </p>
          </div>
          <div className="cvp-card" id="cv-card">
            <CvForm siteKey={process.env.TURNSTILE_SITE_KEY || undefined} />
          </div>
        </div>
      </section>

      <section className="pro-wrap cvp-section">
        <Head eyebrow={t('ليه تسيب الـ CV هنا')} title={[t('بياناتك مرة واحدة.'), t('والباقي علينا.')]}>
          {t('بدل ما تكتب نفس البيانات في كل إعلان، سيبها مرة، وإحنا نرجعلك لما نلاقي المناسب.')}
        </Head>
        <div className="cvp-why">
          <div className="cvp-fields-tile">
            <ul aria-hidden="true">
              {CATEGORIES.slice(0, 36).map((c) => (
                <li key={c}>
                  <CategoryIcon category={c} />
                </li>
              ))}
            </ul>
            <p>
              <strong>{numberLabel(CATEGORIES.length, loc)}</strong>
              <span>{t('مجال، من المحاسبة والمبيعات للتمريض والسواقة')}</span>
            </p>
          </div>
          <ul className="cvp-reasons">
            {REASONS.map(([icon, title, body]) => (
              <li key={title}>
                <MIcon name={icon} size={28} />
                <h3>{t(title)}</h3>
                <p>{t(body)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {shown.length > 0 ? (
        <section className="cvp-where">
          <div className="pro-wrap cvp-section">
            <Head eyebrow={t('ممكن تشتغل فين')} title={[t('شركات محتاجة ناس'), t('دلوقتي.')]}>
              {t('لو وظيفة من دول تناسبك، قدم عليها على طول ومتستناش مكالمتنا.')}
            </Head>
            <ul className="cvp-companies">
              {shown.map((c) => (
                <li key={c.name}>
                  <Mark company={c} size={64} />
                  <div>
                    <h3>
                      <Link href={companyPage(c)}>
                        <bdi>{c.name}</bdi>
                      </Link>
                    </h3>
                    {c.industry ? (
                      <p>
                        <bdi>{c.industry}</bdi>
                      </p>
                    ) : null}
                    <ul>
                      {c.jobs.slice(0, 3).map((j) => (
                        <li key={j.slug}>
                          <Link href={`/jobs/${encodeURIComponent(j.slug)}`}>
                            <bdi>{j.title}</bdi>
                          </Link>
                        </li>
                      ))}
                      {c.jobs.length > 3 ? (
                        <li>
                          <Link href={companyPage(c)}>{t('و{n} كمان', { n: numberLabel(c.jobs.length - 3, loc) })}</Link>
                        </li>
                      ) : null}
                    </ul>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="pro-wrap cvp-section">
        <Head eyebrow={t('بيحصل إيه بعد ما تبعت')} title={[t('أربع خطوات،'), t('وكلها واضحة.')]}>
          {t('ده اللي بيحصل بعد ما الـ CV يوصلنا. ولو عايز تتابع طلبك بنفسك، قدم على وظيفة من حسابك.')}
        </Head>
        <ol className="cvp-steps">
          {STEPS.map(([title, body], i) => (
            <li key={title}>
              <span aria-hidden="true">{numberLabel(i + 1, loc)}</span>
              <h3>{t(title)}</h3>
              <p>{t(body)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="pro-wrap cvp-section cvp-faq">
        <div>
          <p className="pro-eyebrow">{t('أسئلة بتتكرر')}</p>
          <h2>{t('قبل ما تبعت')}</h2>
        </div>
        <div>
          {QUESTIONS.map(([q, a, link], i) => (
            <details key={q} open={i === 0}>
              <summary>
                <span>{t(q)}</span>
                <i aria-hidden="true" />
              </summary>
              <p>
                {t(a)} {link ? <Link href={link.href}>{t(link.label)}</Link> : null}
              </p>
            </details>
          ))}
        </div>
      </section>

      <section className="pro-employer cvp-end">
        <div className="pro-wrap">
          <div>
            <h2>{t('جاهز؟ سيب الـ CV دلوقتي.')}</h2>
            <p>{t('بياخد حوالي دقيقتين.')}</p>
          </div>
          <a href="#apply" className="pro-cta">
            <span>{t('ارفع الـ CV')}</span>
            <MIcon name="arrow_back" size={18} />
          </a>
        </div>
      </section>
      <ApplyBar />
    </main>
  );
}

function Head({ eyebrow, title, children }: { eyebrow: string; title: [string, string]; children: string }) {
  return (
    <header className="cvp-head">
      <div>
        <p className="pro-eyebrow">{eyebrow}</p>
        <h2>
          {title[0]}
          <br />
          {title[1]}
        </h2>
      </div>
      <p>{children}</p>
    </header>
  );
}
