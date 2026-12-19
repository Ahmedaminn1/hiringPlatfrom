/* eslint-disable */
// Generated from docs/product/source/1-Core/screens/Admin.html. Sample data is from the design.
import { Fragment } from 'react';
import Link from 'next/link';
import { css } from '../css';

export const metadata = { title: "مركز تحكم الأدمن" };

const DATA: Record<string, any> = {
 "tabs": [
  {
   "name": "طلبات الشركات",
   "count": 3,
   "cstyle": "font-size:12px;padding:1px 8px;border-radius:20px;background:#F59E0B;color:#16181D",
   "style": "font:inherit;display:flex;justify-content:space-between;align-items:center;padding:11px 12px;border-radius:10px;border:0;background:#2A2D33;color:#fff;font-weight:600;cursor:pointer;text-align:right"
  },
  {
   "name": "مراجعة الوظايف",
   "count": 2,
   "cstyle": "font-size:12px;padding:1px 8px;border-radius:20px;background:#F59E0B;color:#16181D",
   "style": "font:inherit;display:flex;justify-content:space-between;align-items:center;padding:11px 12px;border-radius:10px;border:0;background:none;color:#C9CBD0;cursor:pointer;text-align:right"
  },
  {
   "name": "اعتراضات الـ AI",
   "count": 4,
   "cstyle": "font-size:12px;padding:1px 8px;border-radius:20px;background:#F59E0B;color:#16181D",
   "style": "font:inherit;display:flex;justify-content:space-between;align-items:center;padding:11px 12px;border-radius:10px;border:0;background:none;color:#C9CBD0;cursor:pointer;text-align:right"
  },
  {
   "name": "طلبات الحذف",
   "count": 1,
   "cstyle": "font-size:12px;padding:1px 8px;border-radius:20px;background:#F59E0B;color:#16181D",
   "style": "font:inherit;display:flex;justify-content:space-between;align-items:center;padding:11px 12px;border-radius:10px;border:0;background:none;color:#C9CBD0;cursor:pointer;text-align:right"
  },
  {
   "name": "الشكاوى",
   "count": "",
   "cstyle": "display:none",
   "style": "font:inherit;display:flex;justify-content:space-between;align-items:center;padding:11px 12px;border-radius:10px;border:0;background:none;color:#C9CBD0;cursor:pointer;text-align:right"
  },
  {
   "name": "إعدادات المنصة",
   "count": "",
   "cstyle": "display:none",
   "style": "font:inherit;display:flex;justify-content:space-between;align-items:center;padding:11px 12px;border-radius:10px;border:0;background:none;color:#C9CBD0;cursor:pointer;text-align:right"
  }
 ],
 "title": "طلبات الشركات (من فورم التواصل)",
 "listTitle": "محتاجة تحقق قبل التفعيل",
 "kpis": [
  {
   "k": "طلبات جديدة",
   "v": "3"
  },
  {
   "k": "شركات نشطة",
   "v": "[س]"
  },
  {
   "k": "متعلّقة",
   "v": "0"
  },
  {
   "k": "متوسط وقت التحقق",
   "v": "[س] يوم"
  }
 ],
 "rows": [
  {
   "a": "[شركة معارض ديكور]",
   "b": "سجل تجاري ✓ · بطاقة ضريبية ناقصة",
   "state": "ناقص مستند",
   "badge": "padding:4px 10px;border-radius:20px;font-size:12px;font-weight:600;background:#FFF1DB;color:#7A4A06",
   "due": "من يومين",
   "act": "راجع"
  },
  {
   "a": "[شركة استيراد]",
   "b": "كل المستندات موجودة",
   "state": "جاهزة للتفعيل",
   "badge": "padding:4px 10px;border-radius:20px;font-size:12px;font-weight:600;background:#E6F4EA;color:#14532D",
   "due": "النهارده",
   "act": "فعّل"
  }
 ],
 "audit": [
  {
   "who": "[أدمن 1]",
   "what": "فعّل [شركة استيراد] — السبب: المستندات مكتملة",
   "when": "من ساعة"
  },
  {
   "who": "[أدمن 2]",
   "what": "فتح ملف [مرشح] — السبب: اعتراض مفتوح",
   "when": "من 3 ساعات"
  },
  {
   "who": "[أدمن 1]",
   "what": "أخفى وظيفة «سكرتيرة» — السبب: شرط تمييزي",
   "when": "امبارح"
  }
 ]
};

export default function Screen() {
  const { audit, kpis, listTitle, rows, tabs, title } = DATA;
  return (
<div dir="rtl" style={{"minHeight":"1200px","background":"#F4F5F3","fontFamily":"'IBM Plex Sans Arabic',system-ui,sans-serif","color":"#16181D"}}><div style={{"display":"flex","flexWrap":"wrap","minHeight":"1200px"}}><nav style={{"flex":"1 1 220px","maxWidth":"240px","background":"#16181D","color":"#fff","padding":"24px 16px","display":"flex","flexDirection":"column","gap":"6px"}} aria-label="قائمة الأدمن"><Link href="/screens" style={{"fontSize":"20px","fontWeight":"700","color":"#fff","padding":"0 10px 4px"}}>[اسم الموقع]</Link><span style={{"fontSize":"12px","color":"#9A9EA5","padding":"0 10px 14px"}}>مركز تحكم الأدمن</span>{(tabs ?? []).map((t: any, _i: number) => (<Fragment key={_i}><button type="button" style={css(`${t.style ?? ''}`)}><span>{t.name}</span><span style={css(`${t.cstyle ?? ''}`)}>{t.count}</span></button></Fragment>))}</nav><main style={{"flex":"999 1 560px","minWidth":"0","padding":"28px","display":"flex","flexDirection":"column","gap":"18px"}}><div style={{"display":"flex","justifyContent":"space-between","alignItems":"center","flexWrap":"wrap","gap":"12px"}}><h1 style={{"margin":"0","fontSize":"26px"}}>{title}</h1><label style={{"flex":"0 1 320px"}}><span style={{"position":"absolute","width":"1px","height":"1px","overflow":"hidden"}}>بحث</span><input type="text" placeholder="ابحث بالاسم أو الرقم أو الـ ID…" style={{"width":"100%","boxSizing":"border-box","font":"inherit","padding":"10px 12px","border":"1px solid #D3D5D0","borderRadius":"10px"}} /></label></div><div style={{"display":"grid","gridTemplateColumns":"repeat(auto-fit,minmax(170px,1fr))","gap":"12px"}}>{(kpis ?? []).map((k: any, _i: number) => (<Fragment key={_i}><div style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"14px","padding":"14px"}}><div style={{"fontSize":"13px","color":"#4A4F57"}}>{k.k}</div><div style={{"fontSize":"24px","fontWeight":"700"}}>{k.v}</div></div></Fragment>))}</div><section style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","overflow":"hidden"}}><div style={{"padding":"14px 18px","borderBottom":"1px solid #EDEEEB","fontWeight":"700"}}>{listTitle}</div>{(rows ?? []).map((r: any, _i: number) => (<Fragment key={_i}><div style={{"display":"flex","flexWrap":"wrap","gap":"12px","alignItems":"center","padding":"14px 18px","borderBottom":"1px solid #EDEEEB"}}><div style={{"flex":"1 1 320px","display":"flex","flexDirection":"column","gap":"3px"}}><strong style={{"fontSize":"15px"}}>{r.a}</strong><span style={{"fontSize":"13px","color":"#4A4F57"}}>{r.b}</span></div><span style={css(`${r.badge ?? ''}`)}>{r.state}</span><span style={{"fontSize":"13px","color":"#4A4F57","minWidth":"90px"}}>{r.due}</span><a href="#" style={{"fontSize":"14px","padding":"8px 14px","border":"1px solid #0F766E","borderRadius":"10px"}}>{r.act}</a></div></Fragment>))}</section><section style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","padding":"18px","display":"flex","flexDirection":"column","gap":"12px"}}><strong style={{"fontSize":"16px"}}>إجراءات على الحسابات — كل واحد بسبب مكتوب وسجل وإمكانية تراجع</strong><div style={{"display":"grid","gridTemplateColumns":"repeat(auto-fit,minmax(220px,1fr))","gap":"12px","fontSize":"14px"}}><div style={{"border":"1px solid #E3E4E0","borderRadius":"12px","padding":"12px","display":"flex","flexDirection":"column","gap":"4px"}}><strong>إيقاف حساب</strong><span style={{"color":"#4A4F57","lineHeight":"1.6"}}>مستخدم واحد مايقدرش يدخل. بياناته بتفضل.</span></div><div style={{"border":"1px solid #E3E4E0","borderRadius":"12px","padding":"12px","display":"flex","flexDirection":"column","gap":"4px"}}><strong>إخفاء وظيفة</strong><span style={{"color":"#4A4F57","lineHeight":"1.6"}}>الوظيفة ماتظهرش، والمتقدمين ياخدوا رد تلقائي.</span></div><div style={{"border":"1px solid #F0C2BD","borderRadius":"12px","padding":"12px","display":"flex","flexDirection":"column","gap":"4px"}}><strong style={{"color":"#8A1C1C"}}>تعليق شركة</strong><span style={{"color":"#5C2A26","lineHeight":"1.6"}}>كل وظايفها تتوقف، والمرشحين يتبلغوا. محتاج موافقة أدمن تاني.</span></div></div><label style={{"display":"flex","flexDirection":"column","gap":"6px","fontSize":"14px","fontWeight":"600"}}>السبب (إجباري)<select style={{"font":"inherit","fontWeight":"400","padding":"10px","border":"1px solid #D3D5D0","borderRadius":"10px","background":"#fff"}}><option>اختار سبب…</option><option>محتوى مخالف أو شروط تمييزية</option><option>شكوى مؤكدة من مرشح</option><option>بيانات الشركة مش متوثّقة</option><option>طلب من الشركة نفسها</option></select></label></section><section style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","padding":"18px","display":"flex","flexDirection":"column","gap":"8px","fontSize":"14px"}}><div style={{"display":"flex","justifyContent":"space-between"}}><strong style={{"fontSize":"16px"}}>سجل التدقيق</strong><a href="#" style={{"fontSize":"13px"}}>تصدير</a></div>{(audit ?? []).map((l: any, _i: number) => (<Fragment key={_i}><div style={{"display":"grid","gridTemplateColumns":"1fr 3fr 1fr","gap":"8px","padding":"8px 0","borderTop":"1px solid #EDEEEB"}}><span>{l.who}</span><span>{l.what}</span><span style={{"color":"#4A4F57"}}>{l.when}</span></div></Fragment>))}</section></main></div></div>
  );
}
