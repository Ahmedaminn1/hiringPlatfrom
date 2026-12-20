import Link from 'next/link';

export const metadata = { title: 'الشروط — وظفني' };

// DRAFT: written from what the system does today. A lawyer has to approve the wording before launch.
export default function Page() {
  return (
    <main className="stitch flex-1 max-w-2xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-md [&_ul]:list-disc [&_ul]:ps-6">
      <h1 className="font-headline text-headline-lg text-light-on-surface">شروط الاستخدام</h1>
      <p className="notice rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md">
        دي مسودة لسه تحت المراجعة القانونية.
      </p>
      <h2 className="font-title text-title-lg text-light-on-surface">للمرشح</h2>
      <ul>
        <li>التقديم من غير أي فلوس.</li>
        <li>البيانات اللي بتكتبها تكون صحيحة وتخصّك.</li>
        <li>فيه حد لعدد الطلبات في الأسبوع.</li>
      </ul>
      <h2 className="font-title text-title-lg text-light-on-surface">للشركة</h2>
      <ul>
        <li>الوظيفة بتتراجع قبل النشر، ولازم تكون حقيقية وبمرتب وشروط واضحة.</li>
        <li>ممنوع تطلب من أي مرشح فلوس.</li>
        <li>بيانات المرشحين تستخدمها للتوظيف على وظيفتك بس.</li>
        <li>النشر محتاج توثيق الشركة واشتراك ساري.</li>
      </ul>
      <h2 className="font-title text-title-lg text-light-on-surface">البلاغات</h2>
      <ul>
        <li>أي وظيفة ممكن يتبلّغ عنها، وممكن تتخفي لحد ما تتراجع.</li>
        <li>المنصة تقدر توقف أي حساب بيخالف الشروط.</li>
      </ul>
      <p>
        <Link href="/">الرئيسية</Link>
      </p>
    </main>
  );
}
