import Link from 'next/link';

export const metadata = { title: 'كل الشاشات' };

export default function Screens() {
  return (
    <main>
      <h1>كل الشاشات</h1>
      <p>نماذج التصميم كما وصلت، بأسماء وأرقام توضيحية.</p>
      <h2>الأساسيات</h2>
      <ul>
        <li><Link href="/screens/admin">مركز تحكم الأدمن</Link></li>
        <li><Link href="/screens/appeal">مراجعة واعتراض على نتيجة الذكاء الاصطناعي</Link></li>
        <li><Link href="/screens/applicants">إدارة المتقدمين</Link></li>
        <li><Link href="/screens/candidate">بروفايل المرشح</Link></li>
        <li><Link href="/screens/consent">موافقاتي وبياناتي</Link></li>
        <li><Link href="/screens/home">الرئيسية</Link></li>
        <li><Link href="/screens/interview-manage">إدارة المقابلة من لينك SMS</Link></li>
        <li><Link href="/screens/job-details">تفاصيل الوظيفة والتقديم</Link></li>
        <li><Link href="/screens/jobs">البحث عن وظائف</Link></li>
        <li><Link href="/screens/my-applications">طلباتي ودعواتي</Link></li>
        <li><Link href="/screens/profile">حسابي والسيرة الذاتية</Link></li>
        <li><Link href="/screens/settings">إعدادات الشركة والفريق</Link></li>
        <li><Link href="/screens/talent-pool">بنك المواهب</Link></li>
        <li><Link href="/screens/v2-dashboard">النسخة 2 — لوحة التحكم</Link></li>
        <li><Link href="/screens/v2-post-job">النسخة 2 — نشر وظيفة بقالب</Link></li>
        <li><Link href="/screens/v2-shortlist">النسخة 2 — القايمة المختصرة بالدليل</Link></li>
      </ul>
      <h2>مقابلة الصوت</h2>
      <ul>
        <li><Link href="/screens/ai-done">مقابلة الذكاء الاصطناعي — خلصت</Link></li>
        <li><Link href="/screens/ai-live">مقابلة الذكاء الاصطناعي — أثناء المقابلة</Link></li>
        <li><Link href="/screens/ai-results">نتايج مقابلات الذكاء الاصطناعي</Link></li>
        <li><Link href="/screens/ai-start">مقابلة الذكاء الاصطناعي — البداية</Link></li>
        <li><Link href="/screens/v2-apply-voice">النسخة 2 — تقديم من غير CV</Link></li>
        <li><Link href="/screens/v2-checkin">النسخة 2 — تقييم بعد 3 شهور</Link></li>
        <li><Link href="/screens/v2-messages">النسخة 2 — رسايل المرشح (SMS بلينك)</Link></li>
      </ul>
      <h2>أول ٩٠ يوم</h2>
      <ul>
        <li><Link href="/screens/h90-employees">الموظفين الجداد — من التعيين لأول 90 يوم</Link></li>
        <li><Link href="/screens/h90-offer">خطاب العرض</Link></li>
        <li><Link href="/screens/h90-offer-accept">المرشح · قبول العرض والاستلام</Link></li>
        <li><Link href="/screens/h90-onboarding">استلام الموظف</Link></li>
        <li><Link href="/screens/h90-probation">فترة التجربة وقرار التثبيت</Link></li>
      </ul>
      <h2>التدريب</h2>
      <ul>
        <li><Link href="/screens/in-my">المتدرب · تدريبي</Link></li>
        <li><Link href="/screens/in-program">دفعة صناع المحتوى بالـ AI — تدريب مدفوع</Link></li>
        <li><Link href="/screens/in-setup">إعداد تدريب مدفوع</Link></li>
        <li><Link href="/screens/in-tracker">متابعة المتدربين</Link></li>
      </ul>
    </main>
  );
}
