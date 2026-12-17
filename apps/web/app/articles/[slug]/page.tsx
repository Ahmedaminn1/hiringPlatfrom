import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { articles, articleImages } from '../../../features/articles/articles';
import s from '../../../features/articles/articles.module.css';

export function generateStaticParams() {
  return articles.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: `${articles.find((a) => a.slug === slug)?.title ?? 'مقال'} — وظفني` };
}
export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = articles.find((a) => a.slug === slug);
  if (!article) notFound();
  const illustration = articleImages[article.slug];
  return (
    <main className={s.paper}>
      <Link className={s.back} href="/articles">
        ← كل المقالات
      </Link>
      <header className={s.articleHeader}>
        <span className={s.category}>{article.category}</span>
        <h1>{article.title}</h1>
        <p>{article.intro}</p>
      </header>
      <article className={s.articleBody}>
        {illustration && (
          <Image
            className={s.detailImage}
            src={illustration.src}
            alt={illustration.alt}
            width={1752}
            height={900}
            sizes="(max-width: 760px) 90vw, 720px"
          />
        )}
        {article.sections.map((section) => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            {section.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </section>
        ))}
        {article.source && (
          <p className={s.source}>
            المصدر:{' '}
            <a href={article.source.url} target="_blank" rel="noreferrer">
              {article.source.label} ↗
            </a>
          </p>
        )}
      </article>
      <div className={s.bottom}>
        <Link href="/articles">المزيد من المقالات ←</Link>
        <Link href="/jobs">تصفّح الوظائف ←</Link>
      </div>
    </main>
  );
}
