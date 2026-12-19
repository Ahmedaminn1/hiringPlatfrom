/* eslint-disable */
// Generated from docs/product/source/1-Core/screens/TalentPool.html. Sample data is from the design.
import { Fragment } from 'react';
import Link from 'next/link';
import { css } from '../css';

export const metadata = { title: "بنك المواهب" };

const DATA: Record<string, any> = {
 "folders": [
  {
   "name": "الكل",
   "n": "1,240",
   "style": "padding:9px 14px;border-radius:10px;background:#0F766E;color:#fff;font-size:14px"
  },
  {
   "name": "سكرتارية",
   "n": 86,
   "style": "padding:9px 14px;border-radius:10px;background:#fff;border:1px solid #E3E4E0;color:#16181D;font-size:14px"
  },
  {
   "name": "تسويق وعلاقات عامة",
   "n": 212,
   "style": "padding:9px 14px;border-radius:10px;background:#fff;border:1px solid #E3E4E0;color:#16181D;font-size:14px"
  },
  {
   "name": "مبيعات",
   "n": 340,
   "style": "padding:9px 14px;border-radius:10px;background:#fff;border:1px solid #E3E4E0;color:#16181D;font-size:14px"
  },
  {
   "name": "وصلوا لمقابلة",
   "n": 47,
   "style": "padding:9px 14px;border-radius:10px;background:#fff;border:1px solid #E3E4E0;color:#16181D;font-size:14px"
  }
 ],
 "rows": [
  {
   "ini": "م",
   "name": "[مرشح 1]",
   "role": "علاقات عامة · 4 سنين",
   "job": "مسؤول علاقات عامة",
   "stage": "مقابلة HR",
   "rate": "★★★★☆",
   "active": "من يوم"
  },
  {
   "ini": "س",
   "name": "[مرشح 2]",
   "role": "سكرتارية · 3 سنين",
   "job": "سكرتير تنفيذي",
   "stage": "مقابلة فنية",
   "rate": "★★★★★",
   "active": "من 3 أيام"
  },
  {
   "ini": "ر",
   "name": "[مرشح 3]",
   "role": "تسويق رقمي · سنتين",
   "job": "أخصائي تسويق",
   "stage": "اتشاف",
   "rate": "★★★☆☆",
   "active": "من أسبوع"
  },
  {
   "ini": "ع",
   "name": "[مرشح 4]",
   "role": "مبيعات · 6 سنين",
   "job": "مطور أعمال",
   "stage": "عرض (رفض)",
   "rate": "★★★★★",
   "active": "من أسبوعين"
  },
  {
   "ini": "ه",
   "name": "[مرشح 5]",
   "role": "استيراد · 5 سنين",
   "job": "أخصائي استيراد",
   "stage": "فرز تليفوني",
   "rate": "★★★★☆",
   "active": "من شهر"
  },
  {
   "ini": "ن",
   "name": "[مرشح 6]",
   "role": "خدمة عملاء · سنة",
   "job": "سكرتير تنفيذي",
   "stage": "اتشاف",
   "rate": "—",
   "active": "من شهر"
  },
  {
   "ini": "د",
   "name": "[مرشح 7]",
   "role": "مهندس ديكور · 3 سنين",
   "job": "مهندس ديكور",
   "stage": "مقابلة HR",
   "rate": "★★★★☆",
   "active": "من شهرين"
  }
 ]
};

export default function Screen() {
  const { folders, rows } = DATA;
  return (
<div dir="rtl" style={{"minHeight":"1000px","background":"#F4F5F3","fontFamily":"'IBM Plex Sans Arabic',system-ui,sans-serif","color":"#16181D"}}><div style={{"display":"flex","flexWrap":"wrap","minHeight":"1000px"}}><nav style={{"flex":"1 1 220px","maxWidth":"240px","background":"#0F3D3A","color":"#fff","padding":"24px 16px","display":"flex","flexDirection":"column","gap":"6px"}} aria-label="قائمة صاحب العمل"><Link href="/screens" style={{"fontSize":"21px","fontWeight":"700","color":"#fff","padding":"0 10px 18px"}}>[اسم الموقع]</Link><Link href="/screens/v2-dashboard" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>الرئيسية</Link><Link href="/screens/applicants" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>الوظائف والمتقدمين</Link><Link href="/screens/talent-pool" style={{"padding":"11px 12px","borderRadius":"10px","background":"#1C5A55","color":"#fff","fontWeight":"600"}}>بنك المواهب</Link><Link href="/screens/settings" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>الفريق والإعدادات</Link></nav><main style={{"flex":"999 1 560px","minWidth":"0","padding":"28px","display":"flex","flexDirection":"column","gap":"18px"}}><div style={{"display":"flex","justifyContent":"space-between","alignItems":"flex-end","flexWrap":"wrap","gap":"12px"}}><div><h1 style={{"margin":"0","fontSize":"26px"}}>بنك المواهب</h1><div style={{"color":"#4A4F57"}}>مرشحين وافقوا يتحفظوا في بنك شركتك — مش متشاركين مع أي شركة تانية. اللي بياناته أقدم من 6 شهور بيتعلّم «محتاج تحديث».</div></div><button type="button" style={{"font":"inherit","fontSize":"14px","padding":"10px 16px","border":"1px solid #D3D5D0","borderRadius":"10px","background":"#fff"}}>تصدير Excel</button></div><div style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"14px","padding":"14px","display":"flex","flexWrap":"wrap","gap":"10px","alignItems":"center"}}><label style={{"flex":"2 1 280px"}}><span style={{"position":"absolute","width":"1px","height":"1px","overflow":"hidden"}}>بحث</span><input type="text" placeholder="اكتب اللي محتاجه: «سكرتيرة بتتكلم إنجليزي في مدينة نصر»" style={{"width":"100%","boxSizing":"border-box","font":"inherit","padding":"11px 14px","border":"1px solid #D3D5D0","borderRadius":"10px"}} /></label><button type="button" style={{"font":"inherit","fontWeight":"600","padding":"11px 20px","border":"0","borderRadius":"10px","background":"#0F766E","color":"#fff"}}>دوّر بالذكاء الاصطناعي</button><div style={{"flexBasis":"100%","display":"flex","flexWrap":"wrap","gap":"8px","fontSize":"13px"}}><button type="button" style={{"font":"inherit","fontSize":"13px","padding":"6px 12px","borderRadius":"20px","border":"1px solid #D3D5D0","background":"#fff"}}>المجال ▾</button><button type="button" style={{"font":"inherit","fontSize":"13px","padding":"6px 12px","borderRadius":"20px","border":"1px solid #D3D5D0","background":"#fff"}}>المدينة ▾</button><button type="button" style={{"font":"inherit","fontSize":"13px","padding":"6px 12px","borderRadius":"20px","border":"1px solid #D3D5D0","background":"#fff"}}>الخبرة ▾</button><button type="button" style={{"font":"inherit","fontSize":"13px","padding":"6px 12px","borderRadius":"20px","border":"1px solid #D3D5D0","background":"#fff"}}>آخر نشاط ▾</button><button type="button" style={{"font":"inherit","fontSize":"13px","padding":"6px 12px","borderRadius":"20px","border":"1px solid #D3D5D0","background":"#fff"}}>التقييم ▾</button></div></div><div style={{"display":"flex","flexWrap":"wrap","gap":"8px"}}>{(folders ?? []).map((f: any, _i: number) => (<Fragment key={_i}><a href="#" style={css(`${f.style ?? ''}`)}>{f.name} <strong>{f.n}</strong></a></Fragment>))}<a href="#" style={{"padding":"9px 14px","borderRadius":"10px","border":"1px dashed #9CC9C2","fontSize":"14px"}}>+ فولدر جديد</a></div><div style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","overflowX":"auto"}}><table style={{"width":"100%","borderCollapse":"collapse","fontSize":"14px","minWidth":"760px"}}><thead><tr style={{"background":"#F7F7F5","textAlign":"right"}}><th style={{"padding":"12px 14px","fontWeight":"600"}}>المرشح</th><th style={{"padding":"12px 14px","fontWeight":"600"}}>آخر وظيفة قدّم عليها</th><th style={{"padding":"12px 14px","fontWeight":"600"}}>وصل لحد فين</th><th style={{"padding":"12px 14px","fontWeight":"600"}}>تقييم الفريق</th><th style={{"padding":"12px 14px","fontWeight":"600"}}>آخر نشاط</th><th style={{"padding":"12px 14px"}}><span style={{"position":"absolute","width":"1px","height":"1px","overflow":"hidden"}}>إجراء</span></th></tr></thead><tbody>{(rows ?? []).map((r: any, _i: number) => (<Fragment key={_i}><tr style={{"borderTop":"1px solid #EDEEEB"}}><td style={{"padding":"12px 14px"}}><Link href="/screens/candidate" style={{"display":"flex","gap":"10px","alignItems":"center","color":"#16181D"}}><span style={{"width":"36px","height":"36px","borderRadius":"50%","background":"#ECF6F4","color":"#0F766E","display":"flex","alignItems":"center","justifyContent":"center","fontWeight":"600"}}>{r.ini}</span><span><strong>{r.name}</strong><br /><span style={{"color":"#4A4F57","fontSize":"13px"}}>{r.role}</span></span></Link></td><td style={{"padding":"12px 14px"}}>{r.job}</td><td style={{"padding":"12px 14px"}}>{r.stage}</td><td style={{"padding":"12px 14px","color":"#B45309","fontWeight":"600"}}>{r.rate}</td><td style={{"padding":"12px 14px","color":"#4A4F57"}}>{r.active}</td><td style={{"padding":"12px 14px"}}><button type="button" style={{"font":"inherit","fontSize":"13px","padding":"7px 12px","border":"1px solid #0F766E","color":"#0F766E","background":"#fff","borderRadius":"8px","whiteSpace":"nowrap"}}>ادعوه لوظيفة</button></td></tr></Fragment>))}</tbody></table></div><div style={{"fontSize":"12px","color":"#6B7078"}}>الأسماء والأرقام للتوضيح فقط</div></main></div></div>
  );
}
