import Link from 'next/link';
import Image from 'next/image';
import { Icon } from '../../app/icons';
import type { JobsPage, PublicJob } from '../../lib/api';
import { numberLabel, salaryLabel } from '../../lib/labels';
import styles from './freelance.module.css';
import { ClosingCountdown } from './closing-countdown';

type MarketProps = { page: JobsPage | null; query?: string };
const jobHref = (job: PublicJob) => `/jobs/${encodeURIComponent(job.slug)}`;
const days = (job: PublicJob) => job.freelance_details?.duration_days != null ? `${numberLabel(job.freelance_details.duration_days)} يوم` : null;
function Skills({ job }: { job: PublicJob }) {
  const skills = job.freelance_details?.skills ?? [];
  return skills.length ? <span className={styles.skillList}>{skills.map(skill => <span key={skill}>{skill}</span>)}</span> : <span>غير محددة</span>;
}
function OpportunityStatus({ job }: { job: PublicJob }) {
  return <div className={styles.opportunityStatus}>{job.applicant_count != null && <span><Icon name="users" /> عدد المتقدمين: {numberLabel(job.applicant_count)}</span>}{job.expires_at && <ClosingCountdown expiresAt={job.expires_at} />}</div>;
}
function FeaturedOpportunity({ job }: { job: PublicJob }) {
  return <article className={styles.featured}><div className={styles.featuredBody}>
    <div><span className={styles.ribbon}>المشروع الأبرز</span><h2><Link href={jobHref(job)}>{job.title}</Link></h2>{job.description && <p className={styles.description}>{job.description}</p>}</div>
    <Image className={styles.projectArt} src="/images/home/freelance-project-ink.webp" alt="" width={500} height={320} />
  </div><div className={styles.featuredBottom}><div><b>الميزانية: </b><strong>{salaryLabel(job.salary) ?? 'غير معلنة'}</strong></div><div><b>المدة: </b>{days(job) ?? 'غير محددة'}</div><div><b>أهم المهارات: </b><Skills job={job} /></div><Link className={styles.action} href={jobHref(job)}>عرض التفاصيل ←</Link></div><OpportunityStatus job={job} /></article>;
}
function OpportunityRow({ job }: { job: PublicJob }) {
  return <li className={styles.row}><div className={styles.rowTitle}><Icon name="clipboard" /><h3><Link href={jobHref(job)}>{job.title}</Link></h3></div><div className={styles.cell}><b>الميزانية:</b><strong>{salaryLabel(job.salary) ?? 'غير معلنة'}</strong></div><div className={styles.cell}><b>المهارات المطلوبة:</b><Skills job={job} /></div><div className={styles.cell}><b><Icon name="clock" /> المدة:</b><span>{days(job) ?? 'غير محددة'}</span></div><Link className={styles.action} href={jobHref(job)}>عرض التفاصيل ←</Link><OpportunityStatus job={job} /></li>;
}
export function FreelanceMarket({ page, query }: MarketProps) {
  const [featured, ...rest] = page?.items ?? [];
  const next = new URLSearchParams(); if (query) next.set('q', query); if (page?.next_cursor) next.set('cursor', page.next_cursor);
  const today = new Intl.DateTimeFormat('ar-EG', { weekday:'long', day:'numeric', month:'long', year:'numeric', timeZone:'Africa/Cairo' }).format(new Date());
  return <main className={styles.market}>
    <header className={styles.masthead}><div className={styles.edition}><span>مشاريع مستقلة</span><span>•</span><span>خدمات احترافية</span><span>•</span><span>فرص مرنة</span></div><div className={styles.title}><h1>سوق العمل الحر</h1><p>فرص مشاريع مستقلة للمحترفين وأصحاب المهارات</p></div><div className={styles.brandArt}><strong>ملحق خاص</strong><span>من جريدة<br />وظفني</span><Image src="/images/home/cairo-ink.webp" alt="" width={490} height={250} /></div></header>
    <div className={styles.dateline}><span>اليوم: {today}</span><span>منصة العمل الحر في مصر</span><span>القاهرة · مصر</span></div>
    <form className={styles.search} action="/freelance" role="search"><label htmlFor="freelance-search">ابحث عن مشروع مناسب</label><input id="freelance-search" name="q" type="search" defaultValue={query} maxLength={100} placeholder="ابحث عن مشروع، مهارة، أو مجال" /><button type="submit">بحث</button></form>
    <div className={styles.layout}><section className={styles.listings} aria-label="فرص العمل الحر">
      {page === null ? <div className={styles.state} role="alert">مقدرناش نحمّل فرص العمل الحر دلوقتي. <Link href="/freelance">حاول تاني</Link></div> : !featured ? <div className={styles.state}><h2>مفيش فرص {query ? 'بتطابق بحثك' : 'عمل حر متاحة دلوقتي'}</h2><p>{query ? 'جرّب كلمة تانية أو شوف كل الفرص.' : 'ارجع تاني قريب عشان تشوف الفرص الجديدة.'}</p>{query && <Link href="/freelance">كل فرص العمل الحر ←</Link>}</div> : <><FeaturedOpportunity job={featured} /><div className={styles.sectionHead}><h2>أحدث المشاريع المتاحة</h2></div>{rest.length ? <ul className={styles.rows}>{rest.map(job => <OpportunityRow key={job.id} job={job} />)}</ul> : <p className={styles.only}>دي كل الفرص المتاحة في الصفحة دي.</p>}{page.next_cursor && <Link className={styles.more} href={`/freelance?${next}`}>شوف فرص أكتر ←</Link>}</>}
    </section><aside className={styles.aside}><section><h2>ملاحظات للمستقلين</h2><ul className={styles.notes}><li>قدّم عرضًا واضحًا ومهنيًا.</li><li>أبرز خبراتك وأعمالك السابقة.</li><li>حدّد المدة والتكلفة بدقة.</li><li>التزم بمواعيد التسليم والجودة.</li></ul><Link className={styles.join} href="/me/profile"><Icon name="user" /> ملفك الشخصي ←</Link><p>جهّز ملفك المهني وراجع تفاصيل كل فرصة قبل التقديم.</p><div className={styles.why}><h3>لماذا العمل الحر؟</h3><ul><li>مرونة في اختيار الفرص.</li><li>تنمية دخلك من مهاراتك.</li><li>بناء سجل أعمال قوي.</li><li>فرص متنوعة في مجالات مطلوبة.</li></ul></div></section><section className={styles.adBox}><span>مساحة إعلانية</span><h3>للإعلان هنا</h3><Link href="/companies/join">تواصل معنا ←</Link></section></aside></div>
  </main>;
}
