/* eslint-disable */
// Generated from docs/product/source/3-First-90-Days/screens/H90Onboarding.html. Sample data is from the design.
import { Fragment } from 'react';
import Link from 'next/link';
import { css } from '../css';

export const metadata = { title: "استلام الموظف" };

const DATA: Record<string, any> = {
 "docs": [
  {
   "t": "صورة البطاقة",
   "s": "اتقبل",
   "badge": "padding:3px 10px;border-radius:20px;font-size:12px;font-weight:600;background:#E6F4EA;color:#14532D",
   "btn": "افتح",
   "btnStyle": "font:inherit;font-size:13px;padding:6px 12px;border-radius:8px;background:#fff;cursor:pointer;border:1px solid #D3D5D0"
  },
  {
   "t": "شهادة المؤهل",
   "s": "اتقبل",
   "badge": "padding:3px 10px;border-radius:20px;font-size:12px;font-weight:600;background:#E6F4EA;color:#14532D",
   "btn": "افتح",
   "btnStyle": "font:inherit;font-size:13px;padding:6px 12px;border-radius:8px;background:#fff;cursor:pointer;border:1px solid #D3D5D0"
  },
  {
   "t": "شهادة التأمينات",
   "s": "محتاج مراجعة",
   "badge": "padding:3px 10px;border-radius:20px;font-size:12px;font-weight:600;background:#E7F0FB;color:#1E3A8A",
   "btn": "اقبل",
   "btnStyle": "font:inherit;font-size:13px;padding:6px 12px;border-radius:8px;background:#fff;cursor:pointer;border:1px solid #0F766E;color:#0F766E"
  },
  {
   "t": "شهادة الميلاد",
   "s": "مطلوب",
   "badge": "padding:3px 10px;border-radius:20px;font-size:12px;font-weight:600;background:#FFF1DB;color:#7A4A06",
   "btn": "ذكّره",
   "btnStyle": "font:inherit;font-size:13px;padding:6px 12px;border-radius:8px;background:#fff;cursor:pointer;border:1px solid #D3D5D0"
  },
  {
   "t": "الفيش الجنائي",
   "s": "مطلوب",
   "badge": "padding:3px 10px;border-radius:20px;font-size:12px;font-weight:600;background:#FFF1DB;color:#7A4A06",
   "btn": "ذكّره",
   "btnStyle": "font:inherit;font-size:13px;padding:6px 12px;border-radius:8px;background:#fff;cursor:pointer;border:1px solid #D3D5D0"
  }
 ],
 "tasks": [
  {
   "t": "تجهيز اللابتوب",
   "who": "IT",
   "done": true
  },
  {
   "t": "إيميل الشركة",
   "who": "IT",
   "done": true
  },
  {
   "t": "تعريف بالفريق يوم 1",
   "who": "المدير",
   "done": false
  },
  {
   "t": "تحديد أهداف أول 3 شهور",
   "who": "المدير",
   "done": false
  }
 ],
 "doneTxt": "الاستلام: 4 من 9",
 "pct": "44%"
};

export default function Screen() {
  const { docs, doneTxt, pct, tasks } = DATA;
  return (
<div dir="rtl" style={{"minHeight":"1100px","background":"#F4F5F3","fontFamily":"'IBM Plex Sans Arabic',system-ui,sans-serif","color":"#16181D"}}><div style={{"display":"flex","flexWrap":"wrap","minHeight":"1100px"}}><nav style={{"flex":"1 1 220px","maxWidth":"240px","background":"#0F3D3A","color":"#fff","padding":"24px 16px","display":"flex","flexDirection":"column","gap":"6px"}} aria-label="قائمة صاحب العمل"><Link href="/screens" style={{"fontSize":"21px","fontWeight":"700","color":"#fff","padding":"0 10px 18px"}}>[اسم الموقع]</Link><Link href="/screens/v2-dashboard" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>الرئيسية</Link><Link href="/screens/v2-post-job" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>نشر وظيفة</Link><Link href="/screens/v2-shortlist" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>القايمة المختصرة</Link><Link href="/screens/h90-employees" style={{"padding":"11px 12px","borderRadius":"10px","background":"#1B5A55","color":"#fff","fontWeight":"600"}}>الموظفين الجداد <span style={{"fontSize":"11px","padding":"1px 6px","borderRadius":"6px","background":"#F59E0B","color":"#16181D","marginRight":"4px"}}>جديد</span></Link><Link href="/screens/in-tracker" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>التدريب المدفوع</Link><Link href="/screens/talent-pool" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>بنك المواهب</Link><Link href="/screens/settings" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>الإعدادات</Link></nav><main style={{"flex":"999 1 560px","minWidth":"0","padding":"28px","display":"flex","flexDirection":"column","gap":"18px"}}><div style={{"display":"flex","justifyContent":"space-between","alignItems":"flex-end","flexWrap":"wrap","gap":"12px"}}><div><Link href="/screens/h90-employees" style={{"fontSize":"14px"}}>→ الموظفين الجداد</Link><h1 style={{"margin":"6px 0 0","fontSize":"26px"}}>استلام [موظف 2] · سكرتير تنفيذي</h1><div style={{"color":"#4A4F57","fontSize":"14px"}}>أول يوم: [التاريخ] · المدير المباشر: [المدير]</div></div><div style={{"minWidth":"220px","display":"flex","flexDirection":"column","gap":"6px"}}><span style={{"fontSize":"13px","color":"#4A4F57"}}>{doneTxt}</span><div style={{"height":"8px","borderRadius":"4px","background":"#EDEEEB"}}><div style={css(`height:8px;border-radius:4px;background:#0F766E;width:${pct ?? ''}`)}></div></div></div></div><div style={{"display":"flex","flexWrap":"wrap","gap":"18px","alignItems":"flex-start"}}><section style={{"flex":"1 1 360px","background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","overflow":"hidden"}}><div style={{"padding":"14px 18px","borderBottom":"1px solid #EDEEEB","display":"flex","justifyContent":"space-between","alignItems":"center"}}><strong>مستندات من الموظف</strong><span style={{"fontSize":"12px","padding":"3px 8px","borderRadius":"6px","background":"#F1F2EF"}}>متشفرة · مدير الشركة ومسؤول التوظيف بس</span></div>{(docs ?? []).map((d: any, _i: number) => (<Fragment key={_i}><div style={{"display":"flex","gap":"10px","alignItems":"center","padding":"12px 18px","borderBottom":"1px solid #EDEEEB","fontSize":"14px"}}><span style={{"flex":"1"}}>{d.t}</span><span style={css(`${d.badge ?? ''}`)}>{d.s}</span><button type="button" style={css(`${d.btnStyle ?? ''}`)}>{d.btn}</button></div></Fragment>))}<div style={{"padding":"12px 18px","fontSize":"13px","color":"#4A4F57"}}>كل فتح لمستند بيتسجل. مدير القسم مابيشوفش المستندات الحساسة.</div></section><section style={{"flex":"1 1 300px","background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","overflow":"hidden"}}><div style={{"padding":"14px 18px","borderBottom":"1px solid #EDEEEB"}}><strong>مهام على الشركة</strong></div>{(tasks ?? []).map((t: any, _i: number) => (<Fragment key={_i}><label style={{"display":"flex","gap":"10px","alignItems":"center","padding":"12px 18px","borderBottom":"1px solid #EDEEEB","fontSize":"14px","cursor":"pointer"}}><input type="checkbox" defaultChecked={!!t.done} /> <span style={{"flex":"1"}}>{t.t}</span><span style={{"fontSize":"12px","color":"#4A4F57"}}>{t.who}</span></label></Fragment>))}<div style={{"padding":"12px 18px"}}><a href="#" style={{"fontSize":"14px"}}>+ أضف مهمة</a> · <a href="#" style={{"fontSize":"14px"}}>عدّل قالب الاستلام</a></div></section></div><div style={{"background":"#ECF6F4","borderRadius":"14px","padding":"14px 18px","fontSize":"14px","lineHeight":"1.7","color":"#1F3D2A"}}>لما الاستلام يكمل، الموظف بيدخل <strong>فترة التجربة</strong> أوتوماتيك، وأول تقييم بيتبعت للمدير يوم 30. <Link href="/screens/h90-probation">شوف فترة التجربة</Link></div></main></div></div>
  );
}
