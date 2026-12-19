/* eslint-disable */
// Generated from docs/product/source/4-Internships/screens/INProgram.html. Sample data is from the design.
import { Fragment } from 'react';
import Link from 'next/link';

export const metadata = { title: "دفعة صناع المحتوى بالـ AI — تدريب مدفوع" };

const DATA: Record<string, any> = {
 "facts": [
  {
   "v": "8 أسابيع",
   "k": "تبدأ [التاريخ]"
  },
  {
   "v": "مدفوع",
   "k": "مكافأة شهرية بنتابع وصولها"
  },
  {
   "v": "8–12",
   "k": "متدرب في الدفعة"
  },
  {
   "v": "أسبوعي",
   "k": "جلسة مشتركة"
  }
 ],
 "cos": [
  {
   "name": "[وكالة محتوى]",
   "role": "متدرب صناعة محتوى بالـ AI",
   "seats": "2 أماكن",
   "stipend": "[س] جنيه/شهر",
   "hours": "25 ساعة/أسبوع",
   "place": "هجين",
   "mentor": "مدير المحتوى · 3 ساعات إشراف أسبوعيًا"
  },
  {
   "name": "[براند أزياء]",
   "role": "متدرب سوشيال ميديا",
   "seats": "3 أماكن",
   "stipend": "[س] جنيه/شهر",
   "hours": "20 ساعة/أسبوع",
   "place": "عن بُعد",
   "mentor": "مسؤولة السوشيال · 2 ساعة أسبوعيًا"
  },
  {
   "name": "[متجر إلكتروني]",
   "role": "متدرب محتوى وإعلانات",
   "seats": "2 أماكن",
   "stipend": "[س] جنيه/شهر",
   "hours": "25 ساعة/أسبوع",
   "place": "من المكتب",
   "mentor": "مدير التسويق · 3 ساعات أسبوعيًا"
  }
 ],
 "plan": [
  {
   "w": "أسبوع 1–2",
   "t": "الجمهور وأدوات الـ AI",
   "d": "Persona + تحليل 3 منافسين"
  },
  {
   "w": "أسبوع 3–4",
   "t": "إنتاج محتوى وتصميمات",
   "d": "Content Calendar لشهر + 5 نماذج محتوى"
  },
  {
   "w": "أسبوع 5–6",
   "t": "حملات ومحتوى متعدد الصيغ",
   "d": "حملة افتراضية (نص + صورة + فيديو قصير)"
  },
  {
   "w": "أسبوع 7–8",
   "t": "مشروع نهائي",
   "d": "مشروع كامل + بورتفوليو جاهز"
  }
 ]
};

export default function Screen() {
  const { cos, facts, plan } = DATA;
  return (
<div dir="rtl" style={{"minHeight":"1500px","background":"#F7F7F5","fontFamily":"'IBM Plex Sans Arabic',system-ui,sans-serif","color":"#16181D"}}><div style={{"background":"#16181D","color":"#fff","fontSize":"13px","padding":"8px 24px","textAlign":"center"}}>شاشة ما بعد الإطلاق: قبل تفعيل إطلاق التدريب، الرابط ده بيرجّع «الصفحة مش موجودة» ومش موجود في أي قايمة.</div><header style={{"background":"#fff","borderBottom":"1px solid #E3E4E0"}}><div style={{"maxWidth":"1200px","margin":"0 auto","padding":"16px 24px","display":"flex","flexWrap":"wrap","alignItems":"center","gap":"24px"}}><Link href="/screens/home" style={{"fontSize":"22px","fontWeight":"700","color":"#16181D"}}>[اسم الموقع]</Link><nav style={{"display":"flex","flexWrap":"wrap","gap":"20px","fontSize":"15px"}}><Link href="/screens/jobs" style={{"color":"#16181D"}}>الوظائف</Link><Link href="/screens/in-program" style={{"color":"#0F766E","fontWeight":"600"}}>التدريب المدفوع</Link></nav></div></header><section style={{"background":"#0F3D3A","color":"#fff"}}><div style={{"maxWidth":"1200px","margin":"0 auto","padding":"56px 24px","display":"flex","flexWrap":"wrap","gap":"32px","alignItems":"flex-end","justifyContent":"space-between"}}><div style={{"flex":"1 1 560px","display":"flex","flexDirection":"column","gap":"14px"}}><span style={{"alignSelf":"flex-start","fontSize":"13px","fontWeight":"700","padding":"4px 12px","borderRadius":"20px","background":"#F59E0B","color":"#16181D"}}>الدفعة التجريبية الأولى · بتتنشر بس بعد تأكيد الشركات والمدربين والمكافآت</span><h1 style={{"margin":"0","fontSize":"42px","lineHeight":"1.3"}}>دفعة صناع المحتوى بالـ AI</h1><p style={{"margin":"0","fontSize":"18px","color":"#C8DEDB","lineHeight":"1.8","maxWidth":"620px"}}>8 أسابيع تدريب <strong style={{"color":"#fff"}}>بمكافأة شهرية</strong> في شركة حقيقية، مع مدرب شغال في المجال. تطلع منها ببورتفوليو وتوصية مكتوبة — دليل على اللي تقدر تعمله، مش شهادة حضور.</p></div><div style={{"flex":"0 1 380px","display":"grid","gridTemplateColumns":"repeat(2,1fr)","gap":"10px"}}>{(facts ?? []).map((f: any, _i: number) => (<Fragment key={_i}><div style={{"background":"#174B47","borderRadius":"14px","padding":"14px"}}><div style={{"fontSize":"24px","fontWeight":"700"}}>{f.v}</div><div style={{"fontSize":"13px","color":"#C8DEDB"}}>{f.k}</div></div></Fragment>))}</div></div></section><main style={{"maxWidth":"1200px","margin":"0 auto","padding":"36px 24px","display":"flex","flexDirection":"column","gap":"28px"}}><section style={{"display":"flex","flexDirection":"column","gap":"14px"}}><h2 style={{"margin":"0","fontSize":"24px"}}>الشركات المشاركة</h2><div style={{"display":"grid","gridTemplateColumns":"repeat(auto-fit,minmax(280px,1fr))","gap":"14px"}}>{(cos ?? []).map((c: any, _i: number) => (<Fragment key={_i}><article style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","padding":"18px","display":"flex","flexDirection":"column","gap":"10px"}}><div style={{"display":"flex","justifyContent":"space-between","alignItems":"center"}}><strong style={{"fontSize":"17px"}}>{c.name}</strong><span style={{"fontSize":"12px","padding":"3px 8px","borderRadius":"6px","background":"#F1F2EF"}}>{c.seats}</span></div><div style={{"fontSize":"14px","color":"#4A4F57"}}>{c.role}</div><div style={{"display":"flex","flexWrap":"wrap","gap":"6px","fontSize":"13px"}}><span style={{"padding":"3px 10px","borderRadius":"6px","background":"#ECF6F4","color":"#0F766E","fontWeight":"600"}}>{c.stipend}</span><span style={{"padding":"3px 10px","borderRadius":"6px","background":"#F1F2EF"}}>{c.hours}</span><span style={{"padding":"3px 10px","borderRadius":"6px","background":"#F1F2EF"}}>{c.place}</span></div><div style={{"fontSize":"13px","color":"#4A4F57"}}>المدرب: {c.mentor}</div></article></Fragment>))}</div></section><div style={{"display":"flex","flexWrap":"wrap","gap":"20px","alignItems":"flex-start"}}><section style={{"flex":"1 1 520px","background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","padding":"22px","display":"flex","flexDirection":"column","gap":"12px"}}><h2 style={{"margin":"0","fontSize":"20px"}}>هتتعلم وتسلّم إيه</h2>{(plan ?? []).map((p: any, _i: number) => (<Fragment key={_i}><div style={{"display":"flex","gap":"14px","padding":"12px 0","borderTop":"1px solid #EDEEEB"}}><span style={{"flex":"none","width":"92px","fontSize":"13px","fontWeight":"700","color":"#0F766E"}}>{p.w}</span><div><strong>{p.t}</strong><div style={{"fontSize":"14px","color":"#4A4F57","lineHeight":"1.7"}}>التسليم: {p.d}</div></div></div></Fragment>))}<div style={{"fontSize":"13px","color":"#4A4F57"}}>+ جلسة مشتركة كل أسبوع لكل المتدربين، مع حد شغال في المجال.</div></section><aside style={{"flex":"1 1 320px","display":"flex","flexDirection":"column","gap":"14px"}}><div style={{"background":"#fff","border":"2px solid #0F766E","borderRadius":"16px","padding":"20px","display":"flex","flexDirection":"column","gap":"12px"}}><strong style={{"fontSize":"18px"}}>إزاي تقدّم</strong><div style={{"fontSize":"14px","lineHeight":"1.8"}}>1. اختار الشركة.<br />2. اكتب سطرين: ليه المجال ده.<br />3. مهمة دخول قصيرة (حوالي 30 دقيقة) — مش شغل للشركة.<br /><strong>مش محتاج خبرة سابقة.</strong><br />للطلبة (سنين أخيرة) والخريجين الجداد، من 18 سنة.</div><a href="#" style={{"textAlign":"center","padding":"14px","borderRadius":"12px","background":"#0F766E","color":"#fff","fontWeight":"700"}}>قدّم على الدفعة</a><div style={{"fontSize":"12px","color":"#4A4F57"}}>آخر ميعاد: [التاريخ] · الأماكن محدودة</div></div><div style={{"background":"#ECF6F4","borderRadius":"16px","padding":"18px","display":"flex","flexDirection":"column","gap":"8px","fontSize":"14px","lineHeight":"1.7","color":"#1F3D2A"}}><strong style={{"fontSize":"16px"}}>إزاي بنحمي مكافأتك</strong><span>• المكافأة الصافية ومواعيد دفعها والإجمالي مكتوبين، وبتوافق عليهم قبل ما تبدأ.</span><span>• الشركة بتدفعلك مباشرة، وكل شهر بنسألك: وصلت؟ لو لأ، بنفتح بلاغ ونراجعه مع الشركة، والقرار بيبقى مكتوب بسببه.</span><span>• تقييمك للتدريب مابيتشافش باسمك من الشركة.</span></div><div style={{"fontSize":"12px","color":"#6B7078","lineHeight":"1.7"}}>التدريب بيقوّي فرصتك في التعيين، بس مش وعد بشغل. الأسماء والأرقام للتوضيح.</div></aside></div></main></div>
  );
}
