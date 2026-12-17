import Link from 'next/link';
import Image from 'next/image';
import { salaries } from './salaries';
import { HowItWorksSteps } from './how-it-works-steps';
import { type PublicJob } from '../../lib/api';
import { CATEGORY_LABELS } from '../../lib/job-form';
import { employmentLabel, salaryLabel, workplaceLabel } from '../../lib/labels';
import styles from './home.module.css';
import { NewspaperNav } from './newspaper-nav';
import { CategorySelect } from './category-select';
import { Icon } from '../../app/icons';
import { CategoryIcon } from './category-icon';
import { ScissorsCoupon } from './scissors-coupon';

const categories = ['social_media', 'content', 'design', 'performance_marketing', 'ai_automation', 'office_management', 'sales'];

export function HomePage({ jobs, failed, signedIn, offers, interviews }: { jobs: PublicJob[]; failed: boolean; signedIn: boolean; offers: number; interviews: number }) {
  return (
    <main className={styles.paper} data-newspaper>
      <div className={styles.edition}><span>جريدة الوظائف</span><span>فرص جديدة · كل يوم</span><span>القاهرة · مصر</span></div>
      <div className={styles.mast}>
        <div className={styles.mastNote}>وظائف مُراجَعة<br /><strong>قبل النشر</strong></div>
        <Link href="/" className={styles.mastLogo} aria-label="وظفني - الرئيسية"><span /> <small>جريدة فرص العمل في مصر</small></Link>
        <div className={styles.mastNote}>قدّم بسهولة<br /><strong>وتابع طلبك</strong></div>
      </div>
      <NewspaperNav signedIn={signedIn} offers={offers} interviews={interviews} />
      <div className={styles.ticker} aria-label="آخر الوظائف">
        <strong>أُضيفت حديثًا</strong>
        {jobs.length ? (
          <div className={styles.tickerTrack}>
            <div className={styles.tickerMove}>
              <div className={styles.tickerItems}>
                {jobs.map((job) => <Link key={job.id} href={`/jobs/${encodeURIComponent(job.slug)}`}>{job.title} · {job.city}{job.salary ? ` · ${salaryLabel(job.salary)}` : ''}</Link>)}
              </div>
              <div className={styles.tickerItems} aria-hidden="true">
                {jobs.map((job) => <span key={job.id}>{job.title} · {job.city}{job.salary ? ` · ${salaryLabel(job.salary)}` : ''}</span>)}
              </div>
            </div>
          </div>
        ) : (
          <div className={styles.tickerTrack}>
            <div className={styles.tickerMove}>
              <div className={styles.tickerItems}>
                <Link href="/jobs">اكتشف أحدث الوظائف</Link>
                <Link href="/jobs">ابحث عن فرصتك في المجال المناسب</Link>
                <Link href="/me/applications">تابع طلباتك خطوة بخطوة</Link>
              </div>
              <div className={styles.tickerItems} aria-hidden="true">
                <span>اكتشف أحدث الوظائف</span><span>ابحث عن فرصتك في المجال المناسب</span><span>تابع طلباتك خطوة بخطوة</span>
              </div>
            </div>
          </div>
        )}
      </div>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <h1>فرصتك القادمة<br /><em>تبدأ من هنا<svg viewBox="0 0 300 22" preserveAspectRatio="none" aria-hidden="true"><path d="M4 15 C60 5,140 4,296 10" stroke="#c62724" strokeWidth="6" fill="none" strokeLinecap="round" /><path d="M30 19 C90 13,170 12,250 15" stroke="#c62724" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".6" /></svg></em></h1>
          <p>وظائف في مجالات متنوعة في مصر. يُذكر الراتب في الإعلان عند توفره، ويمكنك متابعة طلبك خطوة بخطوة.</p>
        </div>
        <div className={styles.art}><span className={styles.artImage} role="img" aria-label="رسم لمدينة القاهرة والنيل" /><span className={styles.stamp}>وظائف جديدة<br /><strong>كل يوم</strong><small>فرصتك هنا</small></span></div>
      </section>
      <form action="/jobs" method="get" role="search" className={styles.search}>
        <label htmlFor="home-q">ابحث عن وظيفة</label>
        <div className={styles.searchControls}>
          <input id="home-q" name="q" type="search" maxLength={100} placeholder="المسمى، المهارة، أو الشركة" autoComplete="off" />
          <CategorySelect />
          <input name="city" aria-label="المدينة" placeholder="المدينة" />
          <button type="submit">ابحث</button>
        </div>
      </form>
      <nav className={styles.quick} aria-label="الأكثر بحثًا"><strong>الأكثر بحثًا:</strong>{categories.map((category) => <Link key={category} href={`/jobs?category=${category}`}>{CATEGORY_LABELS[category]}</Link>)}</nav>
      <section className={styles.section} aria-labelledby="home-categories">
        <div className={styles.sectionHead}><h2 id="home-categories">تصفّح حسب المجال</h2><Link href="/jobs">كل المجالات ←</Link></div>
        <div className={styles.categories}>{categories.map((category, index) => <Link key={category} href={`/jobs?category=${category}`}><CategoryIcon index={index} /><strong>{CATEGORY_LABELS[category]}</strong><small>تصفّح الوظائف</small></Link>)}<Link className={styles.allCategories} href="/jobs"><strong>كل المجالات</strong><span aria-hidden="true">←</span></Link></div>
      </section>
      <section className={styles.section} aria-labelledby="home-latest">
        <div className={styles.sectionHead}><div><h2 id="home-latest">أحدث الوظائف</h2><p>أحدث الوظائف المتاحة على وظفني</p></div><Link href="/jobs">كل الوظائف ←</Link></div>
        <div className={styles.classifiedLayout}><div className={styles.classifiedMain}>
        {failed ? <div className={styles.empty} role="status">تعذّر تحميل الوظائف حاليًا. <Link href="/jobs">انتقل إلى صفحة الوظائف</Link></div> : jobs.length ? <><div className={styles.newspaperJobs}>{jobs.map((job) => <article className={styles.newspaperJob} key={job.id}>
          <h3><Link href={`/jobs/${encodeURIComponent(job.slug)}`}>{job.title}</Link></h3>
          <div className={styles.newspaperJobMeta}><span>{job.city}</span>{job.applicant_count != null && <span>المتقدمون: {job.applicant_count.toLocaleString('ar-EG')}</span>}<span>{[employmentLabel(job.employment_type), workplaceLabel(job.workplace)].filter(Boolean).join(' · ')}</span><Link href={`/jobs/${encodeURIComponent(job.slug)}`}>التفاصيل والتقديم ←</Link></div>
        </article>)}</div><Link className={styles.allJobsLink} href="/jobs">عرض كل الوظائف ←</Link></> : <div className={styles.empty}>لا توجد وظائف متاحة حاليًا. <Link href="/jobs">انتقل إلى صفحة الوظائف</Link></div>}
        <section className={styles.employerFeature} aria-labelledby="employer-feature-title">
          <div className={styles.employerFeatureCopy}>
            <h2 id="employer-feature-title">أصحاب الشركات</h2>
            <p>انشر وظائف شركتك على وظفني وتواصل مع الباحثين عن عمل في مصر.</p>
            <Link href="/companies/join"><Icon name="briefcase" /> انشر وظيفة الآن</Link>
          </div>
          <div className={styles.employerFeatureArt}><Image src="/images/home/employer-newspapers.webp" alt="مجموعة من جرائد وظفني تعرض وظائف مميزة" width={1752} height={900} sizes="(max-width: 700px) 90vw, 50vw" /></div>
        </section>
        </div><aside className={styles.classifiedAside}>
          <div id="salary-market" className={styles.salaryTitle}><strong>بورصة الرواتب</strong><small>تقديرات شهرية</small></div>
          {process.env.NODE_ENV === 'development' ? <>
            <table className={styles.salaryTable}><thead><tr><th>المجال</th><th>الراتب</th><th>الاتجاه / المقارنة</th></tr></thead><tbody>{salaries.map(({ slug, name, range, change, direction }) => <tr key={slug}><td><Link className={styles.salaryRowLink} href={`/salaries/${slug}`}>{name}<span className={styles.salaryLinkHint}>تفاصيل المجال</span></Link></td><td>{range}</td><td className={direction === 'up' ? styles.salaryUp : direction === 'down' ? styles.salaryDown : undefined}>{slug === 'seo' ? '▲ توقع لـ١٠ سنوات' : change}</td></tr>)}</tbody></table>
            <p className={styles.salaryNote}>نطاق SEO من Glassdoor للقاهرة؛ السهم توقع طويل الأجل من SalaryExpert لمصر وليس تغيرًا فعليًا. بقية الأرقام والمقارنات الشهرية تجريبية.</p>
          </> : <p className={styles.salaryNote}>بيانات الراتبات غير متاحة حاليًا.</p>}
          <div className={styles.adBox}><span className={styles.adLabel}>مساحة إعلانية</span><h3>للإعلان هنا</h3><Link href="/companies/join">تواصل معنا ←</Link></div>
          <ScissorsCoupon><h3>أصحاب الشركات</h3><p>أرسل بيانات شركتك واحتياجاتها للتوظيف، وسنتواصل معك لتجهيز حسابك.</p><ul><li>حدد تفاصيل الوظيفة واحتياجاتك</li><li>راجع طلبات المتقدمين وتابعها</li><li>أضف الراتب وتفاصيل الإعلان</li></ul><Link href="/companies/join"><Icon name="briefcase" /> سجّل شركتك</Link></ScissorsCoupon>
        </aside></div>
      </section>
      <section className={styles.newspaperColumn} aria-labelledby="how-it-works">
        <div className={styles.columnHeading}><h2 id="how-it-works">عمود الأسبوع: ما الذي يميز هذه الجريدة؟</h2><span>بقلم: فريق وظفني</span></div>
        <HowItWorksSteps />
      </section>
    </main>
  );
}
