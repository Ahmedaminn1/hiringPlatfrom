/* eslint-disable */
// Generated from docs/product/source/1-Core/screens/Applicants.html. Sample data is from the design.
import { Fragment } from 'react';
import Link from 'next/link';
import { css } from '../css';

export const metadata = { title: "إدارة المتقدمين" };

const DATA: Record<string, any> = {
 "stages": [
  {
   "name": "الوارد",
   "n": 20,
   "style": "padding:10px 16px;border-radius:10px;background:#0F766E;color:#fff;font-size:14px"
  },
  {
   "name": "فرز تليفوني",
   "n": 4,
   "style": "padding:10px 16px;border-radius:10px;background:#fff;border:1px solid #E3E4E0;color:#16181D;font-size:14px"
  },
  {
   "name": "مقابلة HR",
   "n": 2,
   "style": "padding:10px 16px;border-radius:10px;background:#fff;border:1px solid #E3E4E0;color:#16181D;font-size:14px"
  },
  {
   "name": "مقابلة فنية",
   "n": 1,
   "style": "padding:10px 16px;border-radius:10px;background:#fff;border:1px solid #E3E4E0;color:#16181D;font-size:14px"
  },
  {
   "name": "عرض",
   "n": 0,
   "style": "padding:10px 16px;border-radius:10px;background:#fff;border:1px solid #E3E4E0;color:#16181D;font-size:14px"
  },
  {
   "name": "اتعيّن",
   "n": 0,
   "style": "padding:10px 16px;border-radius:10px;background:#fff;border:1px solid #E3E4E0;color:#16181D;font-size:14px"
  }
 ],
 "cands": [
  {
   "sel": true,
   "ini": "د",
   "cov": 90,
   "conf": "عالية",
   "name": "[مرشح 1]",
   "meta": "الجيزة · 3 سنين · مستوى مبتدئ+",
   "last": "علاقات عامة في شركة ديكور (2026 – الآن)",
   "why": "خبرة PR في نفس المجال (ديكور)",
   "ans": "2/2",
   "video": "عنده فيديو",
   "ago": "من 4 أيام",
   "match": 91
  },
  {
   "sel": true,
   "ini": "ك",
   "cov": 70,
   "conf": "متوسطة",
   "name": "[مرشح 2]",
   "meta": "القاهرة · 6 سنين · خبرة",
   "last": "منسق فعاليات في شركة تنظيم معارض (2022 – الآن)",
   "why": "تنظيم فعاليات وتواصل مع الإعلام",
   "ans": "0/2",
   "video": "مفيش فيديو",
   "ago": "من يوم",
   "match": 78
  },
  {
   "sel": false,
   "ini": "أ",
   "cov": 55,
   "conf": "منخفضة",
   "name": "[مرشح 3]",
   "meta": "القاهرة · سنتين · مبتدئ",
   "last": "منسق سوشيال ميديا في وكالة إعلان (2024 – الآن)",
   "why": "دراسة علاقات عامة وإعلان",
   "ans": "0/2",
   "video": "مفيش فيديو",
   "ago": "من 3 أيام",
   "match": 72
  }
 ]
};

export default function Screen() {
  const { cands, stages } = DATA;
  return (
<div dir="rtl" style={{"minHeight":"1200px","background":"#F4F5F3","fontFamily":"'IBM Plex Sans Arabic',system-ui,sans-serif","color":"#16181D"}}><header style={{"background":"#fff","borderBottom":"1px solid #E3E4E0"}}><div style={{"maxWidth":"1240px","margin":"0 auto","padding":"14px 24px","display":"flex","flexWrap":"wrap","alignItems":"center","gap":"16px"}}><Link href="/screens/v2-dashboard" style={{"fontSize":"21px","fontWeight":"700","color":"#16181D"}}>[اسم الموقع]</Link><Link href="/screens/v2-dashboard" style={{"fontSize":"14px"}}>→ لوحة التحكم</Link><div style={{"marginRight":"auto","display":"flex","gap":"8px","flexWrap":"wrap"}}><button type="button" style={{"font":"inherit","fontSize":"14px","padding":"8px 14px","border":"1px solid #D3D5D0","borderRadius":"10px","background":"#fff"}}>تعديل</button><button type="button" style={{"font":"inherit","fontSize":"14px","padding":"8px 14px","border":"1px solid #D3D5D0","borderRadius":"10px","background":"#fff"}}>مشاركة</button><button type="button" style={{"font":"inherit","fontSize":"14px","padding":"8px 14px","border":"1px solid #D3D5D0","borderRadius":"10px","background":"#fff"}}>قفل الوظيفة</button></div></div></header><div style={{"maxWidth":"1240px","margin":"0 auto","padding":"22px 24px","display":"flex","flexDirection":"column","gap":"18px"}}><div><h1 style={{"margin":"0","fontSize":"26px"}}>مسؤول علاقات عامة <span style={{"fontSize":"14px","fontWeight":"600","padding":"3px 10px","borderRadius":"20px","background":"#E6F4EA","color":"#14532D","verticalAlign":"middle"}}>نشطة</span></h1><div style={{"color":"#4A4F57","fontSize":"14px"}}>مدينة نصر · نشرها [الاسم] · 352 مشاهدة · 20 متقدم</div></div><nav style={{"display":"flex","flexWrap":"wrap","gap":"6px"}} aria-label="مراحل التوظيف">{(stages ?? []).map((s: any, _i: number) => (<Fragment key={_i}><a href="#" style={css(`${s.style ?? ''}`)}>{s.name} <strong>{s.n}</strong></a></Fragment>))}</nav><div style={{"display":"flex","flexWrap":"wrap","gap":"20px","alignItems":"flex-start"}}><main style={{"flex":"999 1 560px","minWidth":"0","display":"flex","flexDirection":"column","gap":"12px"}}><div style={{"display":"flex","flexWrap":"wrap","gap":"10px","alignItems":"center"}}><label style={{"flex":"1 1 200px"}}><span style={{"position":"absolute","width":"1px","height":"1px","overflow":"hidden"}}>بحث</span><input type="text" placeholder="ابحث بالاسم أو المهارة…" style={{"width":"100%","boxSizing":"border-box","font":"inherit","padding":"9px 12px","border":"1px solid #D3D5D0","borderRadius":"10px"}} /></label><div style={{"display":"flex","border":"1px solid #D3D5D0","borderRadius":"10px","overflow":"hidden","fontSize":"14px"}}><button type="button" style={{"font":"inherit","padding":"9px 14px","border":"0","background":"#0F766E","color":"#fff"}}>الكل</button><button type="button" style={{"font":"inherit","padding":"9px 14px","border":"0","background":"#fff"}}>اتشافوا</button><button type="button" style={{"font":"inherit","padding":"9px 14px","border":"0","background":"#fff"}}>لسه</button></div><label style={{"fontSize":"14px","display":"flex","gap":"6px","alignItems":"center"}}>ترتيب
<select style={{"font":"inherit","padding":"8px","border":"1px solid #D3D5D0","borderRadius":"8px","background":"#fff"}}><option>نسبة التطابق</option><option>الأحدث</option></select></label></div><div style={{"display":"flex","flexWrap":"wrap","gap":"10px","alignItems":"center","padding":"10px 14px","background":"#16181D","color":"#fff","borderRadius":"12px","fontSize":"14px"}}><label style={{"display":"flex","gap":"8px","alignItems":"center"}}><input type="checkbox" defaultChecked /> 2 متحددين</label><button type="button" style={{"font":"inherit","fontSize":"14px","padding":"6px 12px","border":"0","borderRadius":"8px","background":"#F59E0B","color":"#16181D","fontWeight":"600"}}>انقل لـ «فرز تليفوني»</button><button type="button" style={{"font":"inherit","fontSize":"14px","padding":"6px 12px","border":"1px solid #555","borderRadius":"8px","background":"none","color":"#fff"}}>استبعاد</button><button type="button" style={{"font":"inherit","fontSize":"14px","padding":"6px 12px","border":"1px solid #555","borderRadius":"8px","background":"none","color":"#fff"}}>حفظ في بنك المواهب</button></div>{(cands ?? []).map((c: any, _i: number) => (<Fragment key={_i}><div style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"14px","padding":"18px","display":"flex","flexWrap":"wrap","gap":"14px","alignItems":"flex-start"}}><input type="checkbox" aria-label="تحديد المرشح" defaultChecked={!!c.sel} style={{"marginTop":"6px"}} /><div style={{"width":"48px","height":"48px","borderRadius":"50%","background":"#ECF6F4","color":"#0F766E","display":"flex","alignItems":"center","justifyContent":"center","fontWeight":"700"}}>{c.ini}</div><div style={{"flex":"1 1 300px","display":"flex","flexDirection":"column","gap":"5px"}}><Link href="/screens/candidate" style={{"fontWeight":"600","fontSize":"17px","color":"#16181D"}}>{c.name}</Link><div style={{"fontSize":"14px","color":"#4A4F57"}}>{c.meta}</div><div style={{"fontSize":"14px"}}>{c.last}</div><div style={{"fontSize":"13px","color":"#14532D","background":"#F0F8F2","padding":"6px 10px","borderRadius":"8px"}}>ليه مناسب: {c.why}</div><div style={{"display":"flex","flexWrap":"wrap","gap":"6px","fontSize":"12px","fontWeight":"600"}}><span style={{"padding":"3px 8px","borderRadius":"6px","background":"#F1F2EF"}}>جاوب {c.ans}</span><span style={{"padding":"3px 8px","borderRadius":"6px","background":"#F1F2EF"}}>{c.video}</span><span style={{"padding":"3px 8px","borderRadius":"6px","background":"#F1F2EF"}}>{c.ago}</span></div></div><div style={{"display":"flex","flexDirection":"column","alignItems":"center","gap":"8px","minWidth":"96px"}}><div style={{"fontSize":"12px","color":"#4A4F57"}}>تطابق</div><div style={{"fontWeight":"700","fontSize":"22px","color":"#0F766E"}}>{c.match}%</div><div style={{"fontSize":"12px","color":"#4A4F57","textAlign":"center","lineHeight":"1.6"}}>اكتمال {c.cov}%<br />ثقة الدليل: {c.conf}</div></div></div></Fragment>))}</main><aside style={{"flex":"1 1 240px","maxWidth":"280px","display":"flex","flexDirection":"column","gap":"14px"}}><a href="#" style={{"background":"#E7F0FB","borderRadius":"14px","padding":"16px","color":"#1E3A8A","display":"flex","flexDirection":"column","gap":"4px"}}><strong style={{"fontSize":"16px"}}>19 مقترحين من بنك المواهب</strong><span style={{"fontSize":"13px"}}>ناس قدّموا قبل كده على وظايف شبهها — ادعوهم بضغطة</span></a><div style={{"display":"flex","gap":"10px"}}><a href="#" style={{"flex":"1","background":"#fff","border":"1px solid #E3E4E0","borderRadius":"12px","padding":"12px","color":"#16181D","fontSize":"14px"}}>مستبعدين <strong>7</strong></a><a href="#" style={{"flex":"1","background":"#fff","border":"1px solid #E3E4E0","borderRadius":"12px","padding":"12px","color":"#16181D","fontSize":"14px"}}>غير مطابق <strong>1</strong></a></div><div style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"14px","padding":"16px","display":"flex","flexDirection":"column","gap":"14px","fontSize":"14px"}}><strong style={{"fontSize":"16px"}}>فلترة</strong><fieldset style={{"border":"0","padding":"0","margin":"0","display":"flex","flexDirection":"column","gap":"6px"}}><legend style={{"fontWeight":"600","marginBottom":"6px"}}>المدينة</legend><label><input type="checkbox" /> القاهرة (16)</label><label><input type="checkbox" /> الجيزة (3)</label><label><input type="checkbox" /> قنا (1)</label></fieldset><fieldset style={{"border":"0","padding":"0","margin":"0","display":"flex","flexDirection":"column","gap":"6px"}}><legend style={{"fontWeight":"600","marginBottom":"6px"}}>الخبرة</legend><label><input type="checkbox" /> 0 – 2 سنة (8)</label><label><input type="checkbox" /> 3 – 5 سنين (9)</label><label><input type="checkbox" /> أكتر من 5 (3)</label></fieldset><fieldset style={{"border":"0","padding":"0","margin":"0","display":"flex","flexDirection":"column","gap":"6px"}}><legend style={{"fontWeight":"600","marginBottom":"6px"}}>أسئلة الفرز</legend><label><input type="checkbox" /> جاوب على كله (6)</label><label><input type="checkbox" /> عنده فيديو (2)</label></fieldset><a href="#">تصدير Excel</a></div></aside></div></div></div>
  );
}
