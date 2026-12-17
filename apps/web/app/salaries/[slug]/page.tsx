import Link from 'next/link';
import { notFound } from 'next/navigation';
import { salaries } from '../../../features/home/salaries';
import styles from './salary.module.css';

const details: Record<string, { work: string; skills: string; advice: string }> = {
  'social-media': { work: 'يشمل العمل إدارة صفحات المؤسسات، تخطيط المنشورات ومتابعة تفاعل الجمهور.', skills: 'التخطيط للمحتوى، قراءة مؤشرات الأداء والتواصل مع الجمهور من المهارات المفيدة في المجال.', advice: 'راجع مسؤوليات الوظيفة: هل تشمل التصوير والإعلانات والردود، أم إدارة المحتوى فقط؟' },
  'paid-ads': { work: 'يركز المجال على تخطيط الحملات الإعلانية المدفوعة ومتابعة نتائجها وتحسينها.', skills: 'فهم منصات الإعلان وقياس النتائج وتحليل أداء الحملات مهارات ترتبط بطبيعة العمل.', advice: 'اسأل عن حجم الميزانيات والمنصات ومسؤوليتك عن إعداد المحتوى والتقارير.' },
  'content-writing': { work: 'تشمل كتابة المحتوى إعداد نصوص للمواقع والمنصات والحملات بما يناسب الجمهور والغرض.', skills: 'البحث والتحرير وفهم الجمهور وبناء نماذج أعمال واضحة تساعد في عرض خبرتك.', advice: 'قارن بين العروض حسب نوع المحتوى وعدد القطع المطلوبة ومسؤوليات البحث والتحرير.' },
  'design-video': { work: 'يجمع المجال بين تصميم المواد المرئية وإنتاج أو تحرير الفيديو بحسب احتياجات الوظيفة.', skills: 'تختلف الأدوات حسب الدور؛ ملف الأعمال الذي يوضح طريقة تفكيرك ومهاراتك مهم للمقارنة.', advice: 'تأكد من نطاق العمل المطلوب، مثل المونتاج والتصوير والرسوم المتحركة إلى جانب التصميم.' },
  'ai-automation': { work: 'يركز المجال على تطبيق أدوات الذكاء الاصطناعي والأتمتة في مهام وسير عمل مختلفة.', skills: 'فهم المشكلة واختبار النتائج والتعامل المسؤول مع البيانات يساعد في تقييم الحلول.', advice: 'اقرأ وصف الوظيفة بعناية: الأدوات والمسؤوليات التقنية تختلف من دور لآخر.' },
  seo: { work: 'يهتم تحسين محركات البحث بجعل صفحات المواقع أسهل اكتشافًا وفهمًا لمحركات البحث.', skills: 'البحث والتحليل وفهم المحتوى والجوانب التقنية للمواقع عناصر مرتبطة بهذا المجال.', advice: 'اسأل إن كان الدور يركز على المحتوى أو التحليل أو التحسين التقني للموقع.' },
};

export default async function SalaryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const salary = salaries.find((item) => item.slug === slug);
  if (!salary || process.env.NODE_ENV !== 'development') notFound();
  const detail = details[slug]!;
  const isSeo = slug === 'seo';
  const midpoint = salary.min !== null && salary.max !== null ? (salary.min + salary.max) / 2 : null;
  const values = isSeo ? [6, 8, 17] : midpoint === null ? [] : [midpoint - 2, midpoint - 1.4, midpoint - 1.8, midpoint - 0.8, midpoint - 1.1, midpoint];
  return <main className={styles.page}>
    <Link href="/#salary-market" className={styles.back}>→ العودة لبورصة الرواتب</Link>
    <header className={styles.masthead}><div className={styles.edition}><span>جريدة فرص العمل</span><span>{isSeo ? 'بيانات القاهرة · Glassdoor' : 'عدد تجريبي · مصر'}</span></div><h1>بورصة الرواتب</h1><p>نظرة على المهن وفرص العمل</p></header>
    <div className={styles.headline}><h2>نظرة على رواتب {salary.name}</h2><p>{isSeo ? 'تقديرات إجمالي الأجر الشهري لأخصائي تحسين محركات البحث في القاهرة، وفق Glassdoor. تاريخ الاطلاع: ١٥ ديسمبر ٢٠٢٦.' : 'الأرقام والنسب المعروضة تجريبية لتوضيح شكل الصفحة، وليست بيانات سوق أو توقعات فعلية.'}</p></div>
    <div className={styles.layout}>
      <aside className={styles.column}><section><h3>عن المجال</h3><p>{detail.work}</p></section><section><h3>مهارات تستحق المتابعة</h3><p>{detail.skills}</p></section></aside>
      <section className={styles.chartColumn} aria-labelledby="chart-heading"><h3 id="chart-heading" className={styles.chartTitle}>{isSeo ? 'تقديرات إجمالي الأجر الشهري' : 'حركة الراتب الشهري · مثال توضيحي'}</h3>
        {midpoint !== null ? <><p className={styles.chartUnit}>الراتب بالألف جنيه شهريًا</p><svg viewBox="0 0 680 290" role="img" aria-labelledby="chart-title chart-desc" className={styles.graph}>
          <title id="chart-title">{isSeo ? 'تقديرات راتب أخصائي SEO في القاهرة' : `مثال تخيلي لحركة راتب ${salary.name}`}</title><desc id="chart-desc">{isSeo ? 'الحد الأدنى للنطاق ٦ آلاف، الوسيط ٨ آلاف، والحد الأعلى ١٧ ألف جنيه شهريًا.' : 'ستة أعمدة افتراضية توضح شكل الرسم فقط، ولا تمثل بيانات تاريخية فعلية.'}</desc>
          {[0, 5, 10, 15, 20].map((tick) => <g key={tick}><line x1="70" x2="630" y1={230 - tick * 10} y2={230 - tick * 10} className={styles.gridLine} /><text x="55" y={235 - tick * 10} textAnchor="end">{tick}</text></g>)}
          <line x1="70" x2="70" y1="30" y2="230" className={styles.axis} /><line x1="70" x2="630" y1="230" y2="230" className={styles.axis} />
          {values.map((value, index) => <g key={index}><rect x={isSeo ? 125 + index * 175 : 91 + index * 91} y={230 - value * 10} width="52" height={value * 10} className={styles.bar} /><text x={isSeo ? 151 + index * 175 : 117 + index * 91} y={220 - value * 10} textAnchor="middle">{value.toLocaleString('ar-EG', { maximumFractionDigits: 1 })}</text><text x={isSeo ? 151 + index * 175 : 117 + index * 91} y="257" textAnchor="middle">{isSeo ? ['الحد الأدنى', 'الوسيط', 'الحد الأعلى'][index] : index + 1}</text></g>)}
        </svg><p className={styles.caption}>{isSeo ? 'النطاق المرجّح: ٦–١٧ ألف جنيه · الوسيط: ٨ آلاف جنيه شهريًا' : `فترات افتراضية · النطاق التجريبي: ${salary.range} جنيه شهريًا`}</p></> : <p className={styles.empty}>لا يوجد نطاق تجريبي لهذا المجال لعرض الرسم بعد.</p>}
        <p className={styles.chartNote}>{isSeo ? 'الأعمدة تعرض نطاقًا ووسيطًا في وقت الاطلاع، وليست تغيرًا عبر الزمن. لا تتوفر مقارنة موثوقة بالشهر الماضي.' : 'نقاط الرسم افتراضية بالكامل، ولا تمثل تطورًا فعليًا للرواتب. لا تتوفر لدينا سلسلة تاريخية موثوقة حاليًا.'}</p>
      </section>
      <aside className={styles.column}>{isSeo && <section><h3>توقع طويل الأجل</h3><p>يتوقع SalaryExpert ارتفاع راتب أخصائي SEO في مصر خلال عشر سنوات. هذا تقدير للمستقبل، وليس قياسًا لزيادة حدثت بالفعل، ويستخدم مصدرًا ومنهجية مختلفين عن نطاق Glassdoor.</p><a href="https://www.salaryexpert.com/salary/job/seo-specialist/egypt" target="_blank" rel="noreferrer">المصدر: SalaryExpert ↗</a></section>}<section><h3>قبل مقارنة العروض</h3><p>{detail.advice}</p></section><section><h3>ما العوامل التي تؤثر في الراتب؟</h3><p>الخبرة وطبيعة الشركة ومكان العمل ونطاق المسؤوليات عوامل قد تغيّر العرض من وظيفة إلى أخرى.</p></section></aside>
    </div>
    <div className={styles.bottom}><section><h3>اقرأ الأرقام في سياقها</h3><p>{isSeo ? 'الأجر المعروض إجمالي تقديري يشمل الأجر الأساسي والإضافي، وليس صافي الراتب. يختلف باختلاف الخبرة والشركة، وقد تتغير تقديرات المصدر.' : 'الجدول المعروض في الصفحة الرئيسية مثال تجريبي؛ لا يمكن استخدام نسبه للاستدلال على تغير السوق.'}</p></section><section><h3>المصادر والقراءة</h3>{isSeo ? <p><a href="https://www.glassdoor.com/Salaries/cairo-seo-specialist-salary-SRCH_IL.0%2C5_IM1175_KO6%2C20.htm" target="_blank" rel="noreferrer">Glassdoor: رواتب أخصائي SEO في القاهرة ↗</a>. يعتمد التقدير على بيانات المستخدمين والنمذجة؛ ويمثل النطاق المرجّح الشريحتين المئويتين ٢٥ و٧٥. تم الاطلاع في ١٥ ديسمبر ٢٠٢٦.</p> : slug === 'social-media' ? <p><a href="https://www.glassdoor.com/Salaries/cairo-egypt-social-media-specialist-salary-SRCH_IL.0%2C11_IM1175_KO12%2C35.htm" target="_blank" rel="noreferrer">Glassdoor: رواتب أخصائي السوشيال ميديا في القاهرة ↗</a>. تقديرات إجمالي الأجر مستقلة عن الأرقام التجريبية أعلاه وقد تتغير.</p> : <p>لم تُربط بيانات رواتب موثقة بهذا المجال بعد. سيظهر المصدر والمنهجية هنا عند توفرهما.</p>}{slug === 'ai-automation' && <p><a href="https://www.weforum.org/publications/the-future-of-jobs-report-2025/2-jobs-outlook/" target="_blank" rel="noreferrer">تقرير المنتدى الاقتصادي العالمي ↗</a> يعرض توقعات عالمية، ولا يقيس مصر وحدها.</p>}</section><section><h3>اكتشف الفرص المتاحة</h3><p>استكشف تفاصيل الوظائف المعلنة وقارن بين متطلباتها.</p><Link href="/jobs">تصفح الوظائف ←</Link></section></div>
  </main>;
}
