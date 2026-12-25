import Link from 'next/link';

export const metadata = { title: 'سياسة الخصوصية — وظفني' };

// DRAFT: written from what the system does today. A lawyer has to approve the wording before launch.
export default function Page() {
  return (
    <main className="stitch flex-1 max-w-3xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-md [&_ul]:list-disc [&_ul]:ps-6 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-1 [&_li]:text-body-md [&_li]:text-light-on-surface">
      <h1 className="font-headline text-headline-lg text-light-on-surface">سياسة الخصوصية</h1>
      <p className="rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md font-label text-label-md">
        دي مسودة لسه تحت المراجعة القانونية.
      </p>
      <h2 className="font-headline text-headline-md text-light-on-surface mt-gutter-md">بنجمع إيه</h2>
      <ul>
        <li>رقم موبايلك عشان تدخل.</li>
        <li>بيانات ملفك وإجاباتك في طلبات التقديم.</li>
        <li>
          لو سبت الـ CV من غير حساب: اسمك ورقمك وإيميلك ومحافظتك والمجال اللي عايزه، والملف أو اللينك اللي بعته، وأي حاجة تانية كتبتها في
          الفورم.
        </li>
        <li>لو إنت شركة: اسمك وإيميلك وبيانات الشركة ومستندات التوثيق.</li>
      </ul>
      <h2 className="font-headline text-headline-md text-light-on-surface mt-gutter-md">بنستخدمها في إيه</h2>
      <ul>
        <li>توصيل طلبك للشركة اللي قدمت عندها، ومتابعته.</li>
        <li>الـ CV اللي سبته من غير حساب: بنراجعه ونكلمك لما تيجي وظيفة تناسبك.</li>
        <li>مراجعة الوظايف والبلاغات والاعتراضات وحماية المنصة.</li>
        <li>مفيش رفض أوتوماتيك لأي طلب.</li>
      </ul>
      <h2 className="font-headline text-headline-md text-light-on-surface mt-gutter-md">مين بيشوفها</h2>
      <ul>
        <li>الشركة اللي قدمت عندها، بعد موافقتك، ومعاها رقم موبايلك وإيميلك.</li>
        <li>كل مرة شركة تفتح بياناتك بتتسجل، وتقدر تشوفها.</li>
        <li>الـ CV اللي سبته من غير حساب بيشوفه فريق وظفني بس، ومش بيروح لشركة من غير ما نسألك.</li>
        <li>إدارة المنصة عند المراجعة أو البلاغ.</li>
        <li>مقدمي خدمة الاستضافة وقواعد البيانات اللي بيشغلوا المنصة.</li>
      </ul>
      <h2 className="font-headline text-headline-md text-light-on-surface mt-gutter-md">حقوقك</h2>
      <ul>
        <li>تشوف موافقاتك وتسحب أي واحدة.</li>
        <li>تنزل نسخة من بياناتك.</li>
        <li>تطلب مسح ملفك، وبيتنفذ خلال 30 يوم.</li>
        <li>تعترض على أي طلب قدمته.</li>
        <li>لو سبت الـ CV من غير حساب وعايز تمسحه، ابعتلنا على فيسبوك أو إنستجرام (اللينكات تحت) وهنمسح بياناتك والملف.</li>
      </ul>
      <h2 className="font-headline text-headline-md text-light-on-surface mt-gutter-md">الكوكيز</h2>
      <ul>
        <li>بنستخدم كوكيز الدخول.</li>
        <li>
          وبنستخدم Meta Pixel في الصفحات العامة عشان نقيس الإعلانات، وده بيبعت لفيسبوك عنوان الصفحة، ولو عملت بحث (وكلمة البحث) أو عملت حساب
          أو رفعت سيرتك الذاتية أو نشرت وظيفة أو قدمت على وظيفة أو تدريب أو سبت الـ CV أو بعت طلب تسجيل شركة بيعرف إن ده حصل، وبيحط كوكيز
          منه.
        </li>
        <li>
          وبنستخدم Google Analytics عشان نعرف كام واحد بيزور الموقع وأنهي صفحات بتتفتح. ده بيبعت لجوجل عنوان الصفحة وجيت منين ونوع جهازك
          ومدينتك بالتقريب، وبيحط كوكيز منه. في صفحات الدخول والتقديم و«سيب الـ CV» وصفحات حسابك بيعرف إن الصفحة اتفتحت بس، من غير اسمك أو
          رقمك أو إيميلك.
        </li>
        {process.env.TURNSTILE_SITE_KEY ? (
          <li>صفحة «سيب الـ CV» فيها فحص من Cloudflare بيتأكد إن اللي بيبعت شخص مش برنامج، وده بيشوف عنوان الإنترنت بتاعك ونوع المتصفح.</li>
        ) : null}
      </ul>
      <p>
        <Link className="inline-flex items-center min-h-[44px] font-label text-label-md text-light-primary hover:underline" href="/">
          الرئيسية
        </Link>
      </p>
    </main>
  );
}
