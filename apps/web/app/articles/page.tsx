import Link from 'next/link';
import Image from 'next/image';
import { articles, articleImages } from '../../features/articles/articles';
import s from '../../features/articles/articles.module.css';

export const metadata = { title: 'المقالات — وظفني' };
export default function ArticlesPage() {
  return (
    <main className={s.paper}>
      <header className={s.masthead}>
        <div className={s.eyebrow}>
          <span>عدد خاص · سوق العمل</span>
          <span>القاهرة · مصر</span>
        </div>
        <h1>جريدة المقالات</h1>
        <p>أفكار ومعرفة تساعدك في رحلتك المهنية</p>
      </header>
      <div className={s.banner}>
        <span>العمل الحر</span>
        <span>الرواتب</span>
        <span>الذكاء الاصطناعي</span>
      </div>
      <section className={s.stories} aria-label="المقالات">
        <div className={s.sectionHead}>
          <h2>من صفحات الجريدة</h2>
          <span>مقالات للقراءة والاستكشاف</span>
        </div>
        <div className={s.columns}>
          {articles.map((article, index) => (
            <article className={s.column} key={article.slug}>
              <span className={s.category}>{article.category}</span>
              <h3>
                <Link href={`/articles/${article.slug}`}>{article.title}</Link>
              </h3>
              {articleImages[article.slug] && (
                <Image
                  className={s.articleImage}
                  src={articleImages[article.slug]!.src}
                  alt={articleImages[article.slug]!.alt}
                  width={1752}
                  height={900}
                  sizes="(max-width: 760px) 90vw, 33vw"
                />
              )}
              <div>
                <p className={s.intro}>{article.intro}</p>
                <div className={s.rule} />
                <h4>{article.sections[0]?.heading}</h4>
                {article.sections[0]?.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              <Link className={s.readMore} href={`/articles/${article.slug}`}>
                اقرأ المقال كاملًا ←
              </Link>
              <span className={s.number} aria-hidden="true">
                {['١', '٢', '٣'][index]}
              </span>
            </article>
          ))}
        </div>
      </section>
      <div className={s.bottom}>
        <strong>مساحة للمعرفة وفرص أفضل</strong>
        <Link href="/jobs">تصفّح الوظائف ←</Link>
      </div>
    </main>
  );
}
