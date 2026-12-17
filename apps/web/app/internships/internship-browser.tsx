'use client';
import { useState } from 'react';
import Link from 'next/link';
import type { Program, PublicInternship } from '../../lib/internships';
import { dateLabel, numberLabel, workplaceLabel } from '../../lib/labels';
import s from '../../features/classifieds/classifieds.module.css';

export function InternshipBrowser({ programs, places, unavailable, failed }: { programs: Program[]; places: PublicInternship[]; unavailable?: boolean; failed?: boolean }) {
  const [search, setSearch] = useState('');
  const [term, setTerm] = useState('');
  const [place, setPlace] = useState('');
  const visible = places.filter(i => (!term || `${i.title} ${i.company_name} ${i.city ?? ''}`.toLocaleLowerCase().includes(term.toLocaleLowerCase())) && (!place || i.workplace === place));
  const selectedProgram = programs.find(p => visible.some(i => i.program_slug === p.slug));
  return <main className={s.page}>
    <header className={s.header}><span>جريدة فرص الشغل</span><h1>التدريب المدفوع</h1><p>تعلّم واشتغل مع شركات حقيقية بمكافأة شهرية</p></header>
    <form className={s.search} role="search" onSubmit={e => { e.preventDefault(); setTerm(search.trim()); }}><label htmlFor="training-search">دوّر على تدريب</label><input id="training-search" type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="التدريب، الشركة، أو المدينة" /><button type="submit">بحث</button></form>
    <div className={s.layout}>
      <aside className={s.filters} aria-label="فلترة التدريب"><div className={s.filterHeader}><h2>فلترة التدريب</h2><button className={s.clearFilters} type="button" aria-label="مسح كل الفلاتر والبحث" title="مسح كل الفلاتر والبحث" disabled={!term && !search && !place} onClick={() => { setSearch(''); setTerm(''); setPlace(''); }}>×</button></div><div className={s.filterGroup} role="group" aria-labelledby="training-workplace"><h3 id="training-workplace">مكان التدريب</h3>{['onsite','remote','hybrid'].map(v => <label key={v}><input type="checkbox" checked={place === v} onChange={() => setPlace(place === v ? '' : v)} />{workplaceLabel(v)}</label>)}</div></aside>
      <section className={s.results} aria-label="فرص التدريب"><div className={s.resultsHead}><h2>فرص التدريب</h2><span>{numberLabel(visible.length)} تدريب</span></div>
        {failed ? <div className={s.empty} role="alert">مقدرناش نحمّل التدريبات دلوقتي. <a href="/internships">حاول تاني</a></div> : unavailable ? <div className={s.empty}>التدريب المدفوع هيتفتح قريبًا. هنظهر هنا أول ما يتفتح التقديم.</div> : visible.length === 0 ? <div className={s.empty}>مفيش تدريبات بتطابق بحثك. جرّب فلتر تاني.</div> : <ul className={s.grid} aria-label="أماكن التدريب">{visible.map((i,index) => <li key={i.id} className={`${s.card} ${index % 6 === 3 ? s.dark : ''}`}><span className={s.badge}>تدريب مدفوع</span><h3><Link href={`/internships/${i.id}/apply`}>{i.title}</Link></h3><p>{i.company_name}</p><div className={s.facts}><span>{i.city ?? 'المكان غير محدد'} · {workplaceLabel(i.workplace)}</span><span>{numberLabel(i.hours_per_week)} ساعة في الأسبوع · {numberLabel(i.seats_left)} أماكن</span><span>تبدأ {dateLabel(i.starts_on)} · {numberLabel(i.weeks)} أسابيع</span></div><strong className={s.salary}>{numberLabel(i.stipend_monthly)} جنيه / شهر</strong><Link className={s.details} href={`/internships/${i.id}/apply`}>التفاصيل والتقديم ←</Link></li>)}</ul>}
      </section>
      <aside className={s.ads}><div><small>التدريب المدفوع</small><h2>{selectedProgram?.title ?? 'ابدأ خبرتك'}</h2><p>تدريب بمكافأة شهرية، مع مدرب شغال في المجال.</p></div><div className={s.company}><h2>أصحاب الشركات</h2><p>شارك في تدريب المواهب الجديدة.</p><Link href="/companies/join">سجّل شركتك</Link></div><p>بتدوّر على وظيفة؟ <Link href="/jobs">شوف الوظايف</Link></p></aside>
    </div>
  </main>;
}
