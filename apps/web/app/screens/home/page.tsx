/* eslint-disable */
// Generated from docs/product/source/1-Core/screens/Home.html. Sample data is from the design.
import { Fragment } from 'react';
import Link from 'next/link';

export const metadata = { title: "الرئيسية" };

const DATA: Record<string, any> = {
 "jobs": [
  {
   "ini": "و",
   "title": "مسؤول سوشيال ميديا",
   "co": "[شركة]",
   "city": "مدينة نصر، القاهرة",
   "type": "دوام كامل",
   "place": "هجين",
   "ago": "من يوم"
  },
  {
   "ini": "ب",
   "title": "صانع محتوى (AI)",
   "co": "[شركة]",
   "city": "عن بُعد",
   "type": "دوام كامل",
   "place": "عن بُعد",
   "ago": "من يومين"
  },
  {
   "ini": "م",
   "title": "مصمم جرافيك وموشن",
   "co": "[شركة]",
   "city": "الشيخ زايد، الجيزة",
   "type": "دوام كامل",
   "place": "من المكتب",
   "ago": "من 3 أيام"
  },
  {
   "ini": "ت",
   "title": "أخصائي إعلانات ممولة",
   "co": "[شركة]",
   "city": "المعادي، القاهرة",
   "type": "دوام كامل",
   "place": "هجين",
   "ago": "من 4 أيام"
  },
  {
   "ini": "ش",
   "title": "سكرتير تنفيذي",
   "co": "[شركة]",
   "city": "مدينة نصر، القاهرة",
   "type": "دوام كامل",
   "place": "من المكتب",
   "ago": "من 5 أيام"
  },
  {
   "ini": "ح",
   "title": "محاسب",
   "co": "[شركة]",
   "city": "المعادي، القاهرة",
   "type": "دوام كامل",
   "place": "من المكتب",
   "ago": "من أسبوع"
  }
 ]
};

export default function Screen() {
  const { jobs } = DATA;
  return (
<div dir="rtl" style={{"minHeight":"1500px","background":"#F7F7F5","fontFamily":"'IBM Plex Sans Arabic',system-ui,sans-serif","color":"#16181D"}}><header style={{"background":"#fff","borderBottom":"1px solid #E3E4E0"}}><div style={{"maxWidth":"1200px","margin":"0 auto","padding":"16px 24px","display":"flex","flexWrap":"wrap","alignItems":"center","gap":"24px"}}><Link href="/screens" style={{"fontSize":"22px","fontWeight":"700","color":"#16181D"}}>[اسم الموقع]</Link><nav style={{"display":"flex","flexWrap":"wrap","gap":"20px","fontSize":"15px"}}><Link href="/screens/jobs" style={{"color":"#16181D"}}>الوظائف</Link><a href="#" style={{"color":"#16181D"}}>الشركات</a><a href="#" style={{"color":"#16181D"}}>نصائح مهنية</a></nav><div style={{"marginRight":"auto","display":"flex","gap":"10px","flexWrap":"wrap"}}><a href="#for-companies" style={{"padding":"10px 16px","borderRadius":"10px","fontWeight":"600"}}>للشركات: تواصل معنا</a><a href="#" style={{"padding":"10px 16px","borderRadius":"10px","border":"1px solid #D3D5D0","color":"#16181D"}}>تسجيل الدخول</a><a href="#" style={{"padding":"10px 16px","borderRadius":"10px","background":"#0F766E","color":"#fff","fontWeight":"600"}}>حساب جديد</a></div></div></header><section style={{"background":"#0F3D3A","color":"#fff"}}><div style={{"maxWidth":"1200px","margin":"0 auto","padding":"72px 24px 80px","display":"flex","flexDirection":"column","gap":"24px"}}><span style={{"alignSelf":"flex-start","fontSize":"13px","fontWeight":"600","padding":"4px 12px","borderRadius":"20px","background":"#174B47","color":"#C8DEDB"}}>الأقوى في وظايف الديجيتال والماركتنج والـ AI — وكل وظايف المكتب كمان</span><h1 style={{"margin":"0","fontSize":"48px","lineHeight":"1.25","fontWeight":"700","maxWidth":"760px"}}>قدّم على شغلك الجاي في دقايق، وتابع طلبك خطوة بخطوة</h1><p style={{"margin":"0","fontSize":"19px","color":"#C8DEDB","maxWidth":"640px"}}>ارفع الـ CV مرة واحدة واحنا نملا البيانات، وتابع حالة طلبك واعرف آخر تحديث من الشركة.</p><form style={{"display":"flex","flexWrap":"wrap","gap":"10px","background":"#fff","padding":"10px","borderRadius":"14px","maxWidth":"880px"}}><label style={{"flex":"2 1 260px","display":"flex","flexDirection":"column","padding":"4px 10px"}}><span style={{"fontSize":"12px","color":"#4A4F57"}}>الوظيفة أو المهارة</span><input type="text" placeholder="مثلاً: سوشيال ميديا، محتوى، محاسب" style={{"border":"0","font":"inherit","fontSize":"16px","padding":"4px 0","outline":"none"}} /></label><label style={{"flex":"1 1 180px","display":"flex","flexDirection":"column","padding":"4px 10px","borderRight":"1px solid #E3E4E0"}}><span style={{"fontSize":"12px","color":"#4A4F57"}}>المكان</span><input type="text" placeholder="القاهرة، الجيزة…" style={{"border":"0","font":"inherit","fontSize":"16px","padding":"4px 0","outline":"none"}} /></label><Link href="/screens/jobs" style={{"flex":"0 0 auto","display":"flex","alignItems":"center","padding":"0 28px","minHeight":"52px","borderRadius":"10px","background":"#0F766E","color":"#fff","fontWeight":"600","fontSize":"16px"}}>ابحث</Link></form><div style={{"display":"flex","flexWrap":"wrap","gap":"8px","fontSize":"14px"}}><span style={{"color":"#C8DEDB"}}>الأكثر بحثاً:</span><Link href="/screens/jobs" style={{"color":"#fff","padding":"4px 12px","border":"1px solid #3E6B67","borderRadius":"20px"}}>سوشيال ميديا</Link><Link href="/screens/jobs" style={{"color":"#fff","padding":"4px 12px","border":"1px solid #3E6B67","borderRadius":"20px"}}>كتابة محتوى</Link><Link href="/screens/jobs" style={{"color":"#fff","padding":"4px 12px","border":"1px solid #3E6B67","borderRadius":"20px"}}>ديزاين</Link><Link href="/screens/jobs" style={{"color":"#fff","padding":"4px 12px","border":"1px solid #3E6B67","borderRadius":"20px"}}>تسويق رقمي</Link><Link href="/screens/jobs" style={{"color":"#fff","padding":"4px 12px","border":"1px solid #3E6B67","borderRadius":"20px"}}>أدوات AI</Link><Link href="/screens/jobs" style={{"color":"#fff","padding":"4px 12px","border":"1px solid #2A5652","borderRadius":"20px"}}>سكرتارية وأوفيس</Link><Link href="/screens/jobs" style={{"color":"#fff","padding":"4px 12px","border":"1px solid #2A5652","borderRadius":"20px"}}>حسابات وHR</Link></div></div></section><section style={{"maxWidth":"1200px","margin":"0 auto","padding":"56px 24px","display":"flex","flexDirection":"column","gap":"24px"}}><div style={{"display":"flex","justifyContent":"space-between","alignItems":"center","flexWrap":"wrap","gap":"12px"}}><h2 style={{"margin":"0","fontSize":"28px"}}>أحدث الوظائف</h2><Link href="/screens/jobs" style={{"fontWeight":"600"}}>كل الوظائف ←</Link></div><div style={{"display":"grid","gridTemplateColumns":"repeat(auto-fill,minmax(260px,1fr))","gap":"16px"}}>{(jobs ?? []).map((j: any, _i: number) => (<Fragment key={_i}><Link href="/screens/job-details" style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"14px","padding":"20px","display":"flex","flexDirection":"column","gap":"10px","color":"#16181D"}}><div style={{"display":"flex","gap":"12px","alignItems":"center"}}><div style={{"width":"44px","height":"44px","borderRadius":"10px","background":"#ECF6F4","color":"#0F766E","display":"flex","alignItems":"center","justifyContent":"center","fontWeight":"700"}}>{j.ini}</div><div><div style={{"fontWeight":"600","fontSize":"17px"}}>{j.title}</div><div style={{"fontSize":"14px","color":"#4A4F57"}}>{j.co} · {j.city}</div></div></div><div style={{"display":"flex","flexWrap":"wrap","gap":"6px","fontSize":"13px"}}><span style={{"padding":"3px 10px","borderRadius":"6px","background":"#F1F2EF"}}>{j.type}</span><span style={{"padding":"3px 10px","borderRadius":"6px","background":"#F1F2EF"}}>{j.place}</span></div><div style={{"fontSize":"13px","color":"#4A4F57"}}>{j.ago}</div></Link></Fragment>))}</div></section><section style={{"background":"#fff","borderTop":"1px solid #E3E4E0","borderBottom":"1px solid #E3E4E0"}}><div style={{"maxWidth":"1200px","margin":"0 auto","padding":"56px 24px","display":"grid","gridTemplateColumns":"repeat(auto-fit,minmax(260px,1fr))","gap":"28px"}}><div style={{"display":"flex","flexDirection":"column","gap":"8px"}}><div style={{"fontSize":"15px","fontWeight":"700","color":"#0F766E"}}>1</div><h3 style={{"margin":"0","fontSize":"20px"}}>اعمل بروفايلك مرة واحدة</h3><p style={{"margin":"0","color":"#4A4F57","lineHeight":"1.7"}}>سيرة ذاتية جاهزة + فيديو تعريفي قصير لو حابب.</p></div><div style={{"display":"flex","flexDirection":"column","gap":"8px"}}><div style={{"fontSize":"15px","fontWeight":"700","color":"#0F766E"}}>2</div><h3 style={{"margin":"0","fontSize":"20px"}}>قدّم بضغطة</h3><p style={{"margin":"0","color":"#4A4F57","lineHeight":"1.7"}}>جاوب أسئلة الشركة وتابع حالة طلبك خطوة بخطوة.</p></div><div style={{"display":"flex","flexDirection":"column","gap":"8px"}}><div style={{"fontSize":"15px","fontWeight":"700","color":"#0F766E"}}>3</div><h3 style={{"margin":"0","fontSize":"20px"}}>تابع ردك</h3><p style={{"margin":"0","color":"#4A4F57","lineHeight":"1.7"}}>حالة طلبك واضحة، وبياناتك تحت تحكمك من «موافقاتي».</p></div></div></section><section id="for-companies" style={{"maxWidth":"1200px","margin":"0 auto","padding":"56px 24px"}}><div style={{"background":"#16181D","color":"#fff","borderRadius":"20px","padding":"40px","display":"flex","flexWrap":"wrap","gap":"24px","alignItems":"center","justifyContent":"space-between"}}><div style={{"display":"flex","flexDirection":"column","gap":"10px","maxWidth":"620px"}}><h2 style={{"margin":"0","fontSize":"30px"}}>بتوظّف؟ ابعتلنا احتياجك</h2><p style={{"margin":"0","color":"#C9CBD0","fontSize":"17px","lineHeight":"1.7"}}>فريقنا ينشر الوظيفة ويجهزلك قايمة مختصرة بالدليل: ليه كل مرشح مناسب، والمعلومة جت منين. التسجيل الذاتي للشركات هيفتح بعدين.</p></div><a href="#" style={{"padding":"14px 28px","borderRadius":"12px","background":"#F59E0B","color":"#16181D","fontWeight":"700","fontSize":"16px"}}>املا فورم التواصل</a></div></section><footer style={{"borderTop":"1px solid #E3E4E0","padding":"28px 24px","textAlign":"center","fontSize":"14px","color":"#4A4F57"}}>© [اسم الموقع] · عن الموقع · الخصوصية · تواصل معنا</footer></div>
  );
}
