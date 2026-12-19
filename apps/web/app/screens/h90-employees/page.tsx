/* eslint-disable */
// Generated from docs/product/source/3-First-90-Days/screens/H90Employees.html. Sample data is from the design.
import { Fragment } from 'react';
import Link from 'next/link';
import { css } from '../css';

export const metadata = { title: "الموظفين الجداد — من التعيين لأول 90 يوم" };

const DATA: Record<string, any> = {
 "kpis": [
  {
   "k": "عروض منتظرة رد",
   "v": "1",
   "s": "شوف العرض",
   "href": "H90Offer.dc.html"
  },
  {
   "k": "في الاستلام",
   "v": "1",
   "s": "3 مستندات ناقصة",
   "href": "H90Onboarding.dc.html"
  },
  {
   "k": "تقييمات تجربة مطلوبة",
   "v": "2",
   "s": "واحد منهم النهارده",
   "href": "H90Probation.dc.html"
  },
  {
   "k": "اتثبّتوا من المنصة",
   "v": "1 من 1",
   "s": "نسبة الاستمرار 90 يوم",
   "href": "#"
  }
 ],
 "filters": [
  {
   "name": "الكل",
   "n": 5,
   "style": "font:inherit;font-size:14px;padding:8px 14px;border-radius:20px;border:0;background:#16181D;color:#fff;cursor:pointer"
  },
  {
   "name": "عروض",
   "n": 1,
   "style": "font:inherit;font-size:14px;padding:8px 14px;border-radius:20px;border:1px solid #D3D5D0;background:#fff;cursor:pointer"
  },
  {
   "name": "استلام",
   "n": 1,
   "style": "font:inherit;font-size:14px;padding:8px 14px;border-radius:20px;border:1px solid #D3D5D0;background:#fff;cursor:pointer"
  },
  {
   "name": "فترة تجربة",
   "n": 2,
   "style": "font:inherit;font-size:14px;padding:8px 14px;border-radius:20px;border:1px solid #D3D5D0;background:#fff;cursor:pointer"
  },
  {
   "name": "اتثبّتوا",
   "n": 1,
   "style": "font:inherit;font-size:14px;padding:8px 14px;border-radius:20px;border:1px solid #D3D5D0;background:#fff;cursor:pointer"
  }
 ],
 "rows": [
  {
   "ini": "س",
   "name": "[موظف 1]",
   "job": "مسؤول مبيعات — معرض",
   "st": "offer",
   "state": "العرض اتبعت",
   "badge": "display:inline-block;padding:4px 10px;border-radius:20px;font-size:12px;font-weight:600;background:#FFF1DB;color:#7A4A06",
   "stageTxt": "خطاب العرض",
   "pct": "10%",
   "next": "منتظرين رده — ينتهي بعد يومين",
   "act": "العرض",
   "href": "H90Offer.dc.html"
  },
  {
   "ini": "م",
   "name": "[موظف 2]",
   "job": "سكرتير تنفيذي",
   "st": "onboarding",
   "state": "استلام",
   "badge": "display:inline-block;padding:4px 10px;border-radius:20px;font-size:12px;font-weight:600;background:#E7F0FB;color:#1E3A8A",
   "stageTxt": "الاستلام: 4 من 9",
   "pct": "44%",
   "next": "ناقص: شهادة الميلاد، الفيش",
   "act": "الاستلام",
   "href": "H90Onboarding.dc.html"
  },
  {
   "ini": "ر",
   "name": "[موظف 3]",
   "job": "مسؤول مبيعات",
   "st": "probation",
   "state": "فترة تجربة",
   "badge": "display:inline-block;padding:4px 10px;border-radius:20px;font-size:12px;font-weight:600;background:#ECF6F4;color:#0F766E",
   "stageTxt": "يوم 58 من 90",
   "pct": "64%",
   "next": "تقييم يوم 60 — بعد يومين",
   "act": "التجربة",
   "href": "H90Probation.dc.html"
  },
  {
   "ini": "ه",
   "name": "[موظف 4]",
   "job": "محاسب",
   "st": "probation",
   "state": "فترة تجربة",
   "badge": "display:inline-block;padding:4px 10px;border-radius:20px;font-size:12px;font-weight:600;background:#ECF6F4;color:#0F766E",
   "stageTxt": "يوم 88 من 90",
   "pct": "97%",
   "next": "قرار التثبيت — مطلوب النهارده",
   "act": "القرار",
   "href": "H90Probation.dc.html"
  },
  {
   "ini": "ن",
   "name": "[موظف 5]",
   "job": "خدمة عملاء",
   "st": "confirmed",
   "state": "اتثبّت",
   "badge": "display:inline-block;padding:4px 10px;border-radius:20px;font-size:12px;font-weight:600;background:#E6F4EA;color:#14532D",
   "stageTxt": "خلص الـ 90 يوم",
   "pct": "100%",
   "next": "—",
   "act": "الملف",
   "href": "H90Probation.dc.html"
  }
 ]
};

export default function Screen() {
  const { filters, kpis, rows } = DATA;
  return (
<div dir="rtl" style={{"minHeight":"1100px","background":"#F4F5F3","fontFamily":"'IBM Plex Sans Arabic',system-ui,sans-serif","color":"#16181D"}}><div style={{"display":"flex","flexWrap":"wrap","minHeight":"1100px"}}><nav style={{"flex":"1 1 220px","maxWidth":"240px","background":"#0F3D3A","color":"#fff","padding":"24px 16px","display":"flex","flexDirection":"column","gap":"6px"}} aria-label="قائمة صاحب العمل"><Link href="/screens" style={{"fontSize":"21px","fontWeight":"700","color":"#fff","padding":"0 10px 18px"}}>[اسم الموقع]</Link><Link href="/screens/v2-dashboard" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>الرئيسية</Link><Link href="/screens/v2-post-job" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>نشر وظيفة</Link><Link href="/screens/v2-shortlist" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>القايمة المختصرة</Link><Link href="/screens/h90-employees" style={{"padding":"11px 12px","borderRadius":"10px","background":"#1B5A55","color":"#fff","fontWeight":"600"}}>الموظفين الجداد <span style={{"fontSize":"11px","padding":"1px 6px","borderRadius":"6px","background":"#F59E0B","color":"#16181D","marginRight":"4px"}}>جديد</span></Link><Link href="/screens/in-tracker" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>التدريب المدفوع</Link><Link href="/screens/talent-pool" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>بنك المواهب</Link><Link href="/screens/settings" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>الإعدادات</Link></nav><main style={{"flex":"999 1 560px","minWidth":"0","padding":"28px","display":"flex","flexDirection":"column","gap":"18px"}}><div style={{"display":"flex","justifyContent":"space-between","alignItems":"flex-end","flexWrap":"wrap","gap":"12px"}}><div><div style={{"fontSize":"13px","fontWeight":"700","color":"#0F766E"}}>من التعيين لأول 90 يوم · مجاني</div><h1 style={{"margin":"4px 0 0","fontSize":"26px"}}>الموظفين الجداد</h1><div style={{"color":"#4A4F57"}}>كل اللي اتعيّنوا من المنصة، من خطاب العرض لحد قرار التثبيت.</div></div><button type="button" style={{"font":"inherit","fontSize":"14px","padding":"10px 16px","border":"1px solid #D3D5D0","borderRadius":"10px","background":"#fff"}}>+ أضف موظف من بره المنصة</button></div><div style={{"display":"grid","gridTemplateColumns":"repeat(auto-fit,minmax(170px,1fr))","gap":"12px"}}>{(kpis ?? []).map((k: any, _i: number) => (<Fragment key={_i}><a href={`${k.href ?? ''}`} style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"14px","padding":"14px","color":"#16181D","display":"flex","flexDirection":"column","gap":"2px"}}><span style={{"fontSize":"13px","color":"#4A4F57"}}>{k.k}</span><strong style={{"fontSize":"26px"}}>{k.v}</strong><span style={{"fontSize":"12px","color":"#0F766E"}}>{k.s}</span></a></Fragment>))}</div><div style={{"display":"flex","gap":"6px","flexWrap":"wrap"}}>{(filters ?? []).map((f: any, _i: number) => (<Fragment key={_i}><button type="button" style={css(`${f.style ?? ''}`)}>{f.name} ({f.n})</button></Fragment>))}</div><section style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","overflow":"hidden"}}><div style={{"display":"grid","gridTemplateColumns":"2fr 1.3fr 1.6fr 1.6fr 1fr","gap":"10px","padding":"12px 18px","background":"#F7F7F5","fontSize":"13px","fontWeight":"600","color":"#4A4F57"}}><span>الموظف</span><span>الحالة</span><span>المرحلة</span><span>الخطوة الجاية</span><span></span></div>{(rows ?? []).map((r: any, _i: number) => (<Fragment key={_i}><div style={{"display":"grid","gridTemplateColumns":"2fr 1.3fr 1.6fr 1.6fr 1fr","gap":"10px","padding":"14px 18px","borderTop":"1px solid #EDEEEB","fontSize":"14px","alignItems":"center"}}><span style={{"display":"flex","gap":"10px","alignItems":"center"}}><span style={{"width":"36px","height":"36px","flex":"none","borderRadius":"50%","background":"#ECF6F4","color":"#0F766E","display":"flex","alignItems":"center","justifyContent":"center","fontWeight":"600"}}>{r.ini}</span><span><strong>{r.name}</strong><br /><span style={{"fontSize":"12px","color":"#4A4F57"}}>{r.job}</span></span></span><span style={css(`${r.badge ?? ''}`)}>{r.state}</span><span style={{"display":"flex","flexDirection":"column","gap":"4px"}}><span style={{"fontSize":"12px","color":"#4A4F57"}}>{r.stageTxt}</span><span style={{"height":"6px","borderRadius":"3px","background":"#EDEEEB","display":"block"}}><span style={css(`display:block;height:6px;border-radius:3px;background:#0F766E;width:${r.pct ?? ''}`)}></span></span></span><span style={{"fontSize":"13px"}}>{r.next}</span><a href={`${r.href ?? ''}`} style={{"fontSize":"13px","padding":"7px 10px","border":"1px solid #0F766E","borderRadius":"8px","textAlign":"center"}}>{r.act}</a></div></Fragment>))}</section><div style={{"fontSize":"12px","color":"#6B7078"}}>بيانات الموظفين ملك شركتك بس. الموظفين اللي اتضافوا من بره المنصة مابيدخلوش في قياس نتايج التوظيف. الأسماء للتوضيح.</div></main></div></div>
  );
}
