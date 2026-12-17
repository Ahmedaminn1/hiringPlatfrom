'use client';
import Link from 'next/link';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { JobsPage, JobsQuery } from '../../../lib/api';
import { CATEGORIES, CATEGORY_LABELS } from '../../../lib/job-form';
import { employmentLabel, salaryLabel, workplaceLabel } from '../../../lib/labels';
import { fetchJobs } from './actions';
import s from '../../../features/classifieds/classifieds.module.css';

const groups = [
  { key: 'employment_type' as const, title: 'نوع الدوام', values: ['full_time', 'part_time', 'internship'], label: employmentLabel },
  { key: 'workplace' as const, title: 'مكان العمل', values: ['onsite', 'remote', 'hybrid'], label: workplaceLabel },
  { key: 'category' as const, title: 'التخصص', values: CATEGORIES, label: (v: string) => CATEGORY_LABELS[v] ?? v },
];
const queryString = (query: JobsQuery) => { const params = new URLSearchParams(); for (const [key, value] of Object.entries(query)) if (value) params.set(key, value); return params.toString(); };

export function JobsBrowser({ initialPage, initialQuery }: { initialPage: JobsPage | null; initialQuery: JobsQuery }) {
  const [query, setQuery] = useState(initialQuery);
  const [search, setSearch] = useState(initialQuery.q ?? '');
  const [page, setPage] = useState(initialPage);
  const [loading, setLoading] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  const positions = useRef(new Map<string, DOMRect>());
  const request = useRef(0);
  const update = useCallback(async (next: JobsQuery, push = true) => {
    const id = ++request.current;
    setQuery(next); setSearch(next.q ?? ''); setLoading(true);
    if (push) { const qs = queryString(next); window.history.pushState(null, '', qs ? `?${qs}` : '/jobs'); }
    const result = await fetchJobs(next);
    if (id !== request.current) return;
    positions.current = new Map(Array.from(list.current?.querySelectorAll<HTMLElement>('[data-job]') ?? []).map(el => [el.dataset.job!, el.getBoundingClientRect()]));
    setPage(result); setLoading(false);
  }, []);
  useEffect(() => {
    const onPop = () => { const p = new URLSearchParams(window.location.search); const next: JobsQuery = {}; for (const k of ['q', 'category', 'city', 'employment_type', 'workplace', 'cursor'] as const) next[k] = p.get(k) || undefined; void update(next, false); };
    window.addEventListener('popstate', onPop); return () => window.removeEventListener('popstate', onPop);
  }, [update]);
  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    list.current?.querySelectorAll<HTMLElement>('[data-job]').forEach(el => {
      const old = positions.current.get(el.dataset.job!); const now = el.getBoundingClientRect();
      if (old) el.animate([{ transform: `translate(${old.left - now.left}px, ${old.top - now.top}px)` }, { transform: 'translate(0,0)' }], { duration: 450, easing: 'ease-in-out' });
      else el.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 350, easing: 'ease-in' });
    });
    positions.current.clear();
  }, [page]);
  const active = Object.entries(query).some(([key, value]) => key !== 'cursor' && value);
  const change = (key: keyof JobsQuery, value: string) => void update({ ...query, cursor: undefined, [key]: query[key] === value ? undefined : value });
  return <main className={s.page}>
    <header className={s.header}><span>جريدة فرص الشغل</span><h1>الإعلانات المبوبة</h1><p>فرص شغل جديدة، وتفاصيلها قدامك في مكان واحد</p></header>
    <form className={s.search} role="search" onSubmit={e => { e.preventDefault(); void update({ ...query, q: search.trim() || undefined, cursor: undefined }); }}><label htmlFor="job-search">دوّر على وظيفة</label><input id="job-search" type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="المسمى، المهارة، أو الشركة" maxLength={100} /><button type="submit">بحث</button></form>
    <div className={s.layout}>
      <aside className={s.filters} aria-label="فلترة الوظايف"><div className={s.filterHeader}><h2>فلترة الوظايف</h2><button className={s.clearFilters} type="button" onClick={() => void update({})} disabled={!active && !search} aria-label="مسح كل الفلاتر والبحث" title="مسح كل الفلاتر والبحث">×</button></div>{groups.map(g => <div key={g.key} className={s.filterGroup} role="group" aria-labelledby={`filter-${g.key}`}><h3 id={`filter-${g.key}`}>{g.title}</h3>{g.values.map(v => <label key={v}><input type="checkbox" checked={query[g.key] === v} onChange={() => change(g.key, v)} />{g.label(v)}</label>)}</div>)}</aside>
      <section className={s.results} aria-label="الوظايف"><div className={s.resultsHead}><h2>فرص العمل</h2><span role="status">{loading ? 'بنحمّل الوظايف…' : page ? `${page.items.length.toLocaleString('ar-EG')} وظيفة` : 'تعذّر تحميل الوظايف'}</span></div>
        {!page && !loading ? <div className={s.empty} role="alert">مقدرناش نحمّل الوظايف دلوقتي. <button type="button" onClick={() => void update(query, false)}>حاول تاني</button></div> : page && page.items.length === 0 && !loading ? <div className={s.empty}>مفيش وظايف بتطابق بحثك. جرّب فلتر تاني. <button type="button" onClick={() => void update({})}>شوف كل الوظايف</button></div> : null}
        <ul ref={list} className={s.grid} aria-busy={loading}>{page?.items.map((job, index) => <li key={job.id} data-job={job.id} className={`${s.card} ${index % 6 === 3 ? s.dark : ''}`}><span className={s.badge}>فرصة عمل</span><h3><Link href={`/jobs/${encodeURIComponent(job.slug)}`}>{job.title}</Link></h3><p>{job.company_name ?? 'شركة غير معلنة'}</p><div className={s.facts}><span>{job.city}</span><span>{employmentLabel(job.employment_type)} · {workplaceLabel(job.workplace)}</span></div>{job.applicant_count != null && <p>عدد المتقدمين: {job.applicant_count.toLocaleString('ar-EG')}</p>}{salaryLabel(job.salary) && <strong className={s.salary}>{salaryLabel(job.salary)}</strong>}<Link className={s.details} href={`/jobs/${encodeURIComponent(job.slug)}`}>التفاصيل والتقديم ←</Link></li>)}</ul>
        {page?.next_cursor && <button className={s.more} type="button" onClick={() => void update({ ...query, cursor: page.next_cursor ?? undefined })}>شوف وظايف أكتر ←</button>}
      </section>
      <aside className={s.ads}><div><small>مساحة إعلانية</small><h2>للإعلان هنا</h2><Link href="/companies/join">تواصل معنا ←</Link></div><div className={s.company}><h2>أصحاب الشركات</h2><p>سيب بيانات شركتك واحتياجك للتوظيف، ونتواصل معاك لتجهيز حسابك.</p><Link href="/companies/join">سجّل شركتك</Link></div><p>بتدوّر على تدريب مدفوع؟ <Link href="/internships">شوف التدريب المدفوع</Link></p></aside>
    </div>
  </main>;
}
