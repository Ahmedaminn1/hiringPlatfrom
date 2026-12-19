/* eslint-disable */
// Generated from docs/product/source/1-Core/screens/Consent.html. Sample data is from the design.
import { Fragment } from 'react';
import Link from 'next/link';
import { css } from '../css';

export const metadata = { title: "موافقاتي وبياناتي" };

const DATA: Record<string, any> = {
 "items": [
  {
   "id": "app",
   "name": "معالجة طلباتي",
   "purpose": "نستخدم بياناتي في تقييم طلبي للوظايف اللي قدّمت عليها بس.",
   "scope": "كل وظيفة قدّمت عليها",
   "date": "من 12 نوفمبر",
   "ver": "1.0",
   "req": true,
   "state": "مفعّلة",
   "badge": "padding:4px 10px;border-radius:20px;font-size:12px;font-weight:600;background:#E6F4EA;color:#14532D",
   "action": "اسحب طلباتي",
   "btn": "font:inherit;font-size:14px;padding:9px 14px;border:1px solid #F0C2BD;border-radius:10px;background:#fff;color:#B42318;min-width:110px"
  },
  {
   "id": "rec",
   "name": "تسجيل المقابلة الصوتية",
   "purpose": "تفريغ وتقييم مضمون إجاباتي للوظيفة دي. التسجيل بيتمسح بعد قفل الوظيفة بـ 90 يوم.",
   "scope": "مسؤول مبيعات — [شركة]",
   "date": "من 14 نوفمبر",
   "ver": "1.0",
   "state": "مفعّلة",
   "badge": "padding:4px 10px;border-radius:20px;font-size:12px;font-weight:600;background:#E6F4EA;color:#14532D",
   "action": "اسحب الموافقة",
   "btn": "font:inherit;font-size:14px;padding:9px 14px;border:1px solid #F0C2BD;border-radius:10px;background:#fff;color:#B42318;min-width:110px"
  },
  {
   "id": "pool",
   "name": "بنك مواهب [شركة]",
   "purpose": "الشركة تقدر ترجعلي في وظايف جاية عندها هي بس.",
   "scope": "[شركة]",
   "date": "من 14 نوفمبر",
   "ver": "1.0",
   "state": "مفعّلة",
   "badge": "padding:4px 10px;border-radius:20px;font-size:12px;font-weight:600;background:#E6F4EA;color:#14532D",
   "action": "اسحب الموافقة",
   "btn": "font:inherit;font-size:14px;padding:9px 14px;border:1px solid #F0C2BD;border-radius:10px;background:#fff;color:#B42318;min-width:110px"
  },
  {
   "id": "jobs",
   "name": "رسايل عن وظايف مناسبة",
   "purpose": "بحد أقصى رسالتين في الأسبوع.",
   "scope": "SMS",
   "date": "غير مفعّلة",
   "ver": "1.0",
   "state": "غير مفعّلة",
   "badge": "padding:4px 10px;border-radius:20px;font-size:12px;font-weight:600;background:#F1F2EF;color:#4A4F57",
   "action": "فعّل",
   "btn": "font:inherit;font-size:14px;padding:9px 14px;border:1px solid #0F766E;border-radius:10px;background:#fff;color:#0F766E;min-width:110px"
  },
  {
   "id": "tg",
   "name": "قناة تليجرام",
   "purpose": "التأكيدات والتذكيرات على تليجرام بدل SMS.",
   "scope": "تليجرام",
   "date": "غير مفعّلة",
   "ver": "1.0",
   "state": "غير مفعّلة",
   "badge": "padding:4px 10px;border-radius:20px;font-size:12px;font-weight:600;background:#F1F2EF;color:#4A4F57",
   "action": "فعّل",
   "btn": "font:inherit;font-size:14px;padding:9px 14px;border:1px solid #0F766E;border-radius:10px;background:#fff;color:#0F766E;min-width:110px"
  },
  {
   "id": "share",
   "name": "عرض ملفي على شركات تانية",
   "purpose": "قريبًا — مش متاحة دلوقتي. لما تتفتح، كل فرصة هيوصلك عنها سؤال «مهتم؟» الأول.",
   "scope": "—",
   "date": "غير مفعّلة",
   "ver": "—",
   "soon": true,
   "state": "قريبًا",
   "badge": "padding:4px 10px;border-radius:20px;font-size:12px;font-weight:600;background:#F1F2EF;color:#4A4F57",
   "action": "—",
   "btn": "font:inherit;font-size:14px;padding:9px 14px;border:1px solid #0F766E;border-radius:10px;background:#fff;color:#0F766E;min-width:110px"
  }
 ],
 "views": [
  {
   "co": "[شركة]",
   "what": "بروفايلك وإجابات المقابلة",
   "when": "من يومين"
  },
  {
   "co": "[شركة]",
   "what": "بيانات التواصل (بعد القايمة المختصرة)",
   "when": "امبارح"
  },
  {
   "co": "[شركة تانية]",
   "what": "بروفايلك (قدّمت عندهم)",
   "when": "من أسبوع"
  }
 ]
};

export default function Screen() {
  const { items, views } = DATA;
  return (
<div dir="rtl" style={{"minHeight":"1250px","background":"#F7F7F5","fontFamily":"'IBM Plex Sans Arabic',system-ui,sans-serif","color":"#16181D"}}><header style={{"background":"#fff","borderBottom":"1px solid #E3E4E0"}}><div style={{"maxWidth":"1100px","margin":"0 auto","padding":"16px 24px","display":"flex","flexWrap":"wrap","alignItems":"center","gap":"20px"}}><Link href="/screens/home" style={{"fontSize":"22px","fontWeight":"700","color":"#16181D"}}>[اسم الموقع]</Link><nav style={{"display":"flex","flexWrap":"wrap","gap":"18px","fontSize":"15px"}}><Link href="/screens/jobs" style={{"color":"#16181D"}}>الوظائف</Link><Link href="/screens/my-applications" style={{"color":"#16181D"}}>طلباتي</Link><Link href="/screens/profile" style={{"color":"#16181D"}}>بروفايلي</Link><Link href="/screens/consent" style={{"fontWeight":"600"}}>موافقاتي</Link></nav></div></header><div style={{"maxWidth":"1100px","margin":"0 auto","padding":"28px 24px","display":"flex","flexDirection":"column","gap":"20px"}}><div><h1 style={{"margin":"0","fontSize":"28px"}}>موافقاتي وبياناتي</h1><p style={{"margin":"6px 0 0","color":"#4A4F57"}}>كل موافقة لغرض واحد. تقدر تسحب أي واحدة في أي وقت، والسحب بيتنفذ فورًا.</p></div><section style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","overflow":"hidden"}}><div style={{"padding":"16px 20px","borderBottom":"1px solid #EDEEEB"}}><h2 style={{"margin":"0","fontSize":"19px"}}>موافقاتي</h2></div>{(items ?? []).map((c: any, _i: number) => (<Fragment key={_i}><div style={{"display":"flex","flexWrap":"wrap","gap":"14px","alignItems":"center","padding":"16px 20px","borderBottom":"1px solid #EDEEEB"}}><div style={{"flex":"1 1 380px","display":"flex","flexDirection":"column","gap":"4px"}}><strong style={{"fontSize":"15px"}}>{c.name}</strong><span style={{"fontSize":"13px","color":"#4A4F57","lineHeight":"1.6"}}>{c.purpose}</span><span style={{"fontSize":"12px","color":"#6B7078"}}>{c.scope} · {c.date} · نص الموافقة إصدار {c.ver}</span></div><span style={css(`${c.badge ?? ''}`)}>{c.state}</span><button type="button" style={css(`${c.btn ?? ''}`)}>{c.action}</button></div></Fragment>))}</section><section style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","padding":"20px","display":"flex","flexDirection":"column","gap":"12px"}}><h2 style={{"margin":"0","fontSize":"19px"}}>مين شاف بياناتي</h2><div style={{"display":"grid","gridTemplateColumns":"2fr 2fr 1fr","gap":"8px","fontSize":"13px","color":"#4A4F57","fontWeight":"600"}}><span>الشركة</span><span>شاف إيه</span><span>امتى</span></div>{(views ?? []).map((v: any, _i: number) => (<Fragment key={_i}><div style={{"display":"grid","gridTemplateColumns":"2fr 2fr 1fr","gap":"8px","fontSize":"14px","padding":"8px 0","borderTop":"1px solid #EDEEEB"}}><span>{v.co}</span><span>{v.what}</span><span style={{"color":"#4A4F57"}}>{v.when}</span></div></Fragment>))}</section><div style={{"display":"flex","flexWrap":"wrap","gap":"16px"}}><section style={{"flex":"1 1 300px","background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","padding":"20px","display":"flex","flexDirection":"column","gap":"10px"}}><h2 style={{"margin":"0","fontSize":"17px"}}>نزّل نسخة من بياناتي</h2><p style={{"margin":"0","fontSize":"14px","color":"#4A4F57","lineHeight":"1.7"}}>ملف فيه بروفايلك وطلباتك وموافقاتك.</p><button type="button" style={{"font":"inherit","padding":"10px","border":"1px solid #D3D5D0","borderRadius":"10px","background":"#fff"}}>اطلب الملف</button></section><section style={{"flex":"1 1 300px","background":"#fff","border":"1px solid #F0C2BD","borderRadius":"16px","padding":"20px","display":"flex","flexDirection":"column","gap":"10px"}}><h2 style={{"margin":"0","fontSize":"17px","color":"#8A1C1C"}}>امسح ملفي</h2><p style={{"margin":"0","fontSize":"14px","color":"#5C2A26","lineHeight":"1.7"}}>بيتنفذ خلال 30 يوم. الشركات اللي قدّمت عندها هتتبلغ تلقائيًا. طلباتك المفتوحة هتتسحب.</p><button type="button" style={{"font":"inherit","padding":"10px","border":"1px solid #F0C2BD","borderRadius":"10px","background":"#fff","color":"#B42318"}}>اطلب مسح الملف</button></section></div><div style={{"fontSize":"12px","color":"#6B7078"}}>نصوص الموافقات ومدد الاحتفاظ تحت المراجعة القانونية.</div></div></div>
  );
}
