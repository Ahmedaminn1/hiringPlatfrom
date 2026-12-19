/* eslint-disable */
// Generated from docs/product/source/1-Core/screens/Jobs.html. Sample data is from the design.
import { Fragment } from 'react';
import Link from 'next/link';

export const metadata = { title: "البحث عن وظائف" };

const DATA: Record<string, any> = {
 "jobs": [
  {
   "ini": "و",
   "title": "مسؤول سوشيال ميديا",
   "cat": "سوشيال ميديا",
   "co": "[شركة]",
   "city": "مدينة نصر",
   "type": "دوام كامل",
   "place": "هجين",
   "exp": "1–3 سنين",
   "fit": "عندك 3 من 3 شروط أساسية",
   "gap": "",
   "ago": "من يوم"
  },
  {
   "ini": "ب",
   "title": "صانع محتوى (AI)",
   "cat": "كتابة محتوى",
   "co": "[شركة]",
   "city": "عن بُعد",
   "type": "دوام كامل",
   "place": "عن بُعد",
   "exp": "سنة+",
   "fit": "عندك 2 من 3 شروط أساسية",
   "gap": "ناقص: لينك بورتفوليو",
   "ago": "من يومين"
  },
  {
   "ini": "ع",
   "title": "مسؤول علاقات عامة ومحتوى",
   "cat": "تسويق عام",
   "co": "[شركة]",
   "city": "التجمع الخامس",
   "type": "دوام كامل",
   "place": "من المكتب",
   "exp": "2–4 سنين",
   "fit": "عندك 2 من 3 شروط أساسية",
   "gap": "بياناتك ناقصة: الإنجليزي",
   "ago": "من 3 أيام"
  },
  {
   "ini": "م",
   "title": "مصمم جرافيك وموشن",
   "cat": "ديزاين وموشن",
   "co": "[شركة]",
   "city": "الشيخ زايد",
   "type": "فريلانس",
   "place": "عن بُعد",
   "exp": "1–3 سنين",
   "fit": "عندك 1 من 3 شروط أساسية",
   "gap": "ناقص: نماذج موشن",
   "ago": "من 4 أيام"
  },
  {
   "ini": "ت",
   "title": "أخصائي إعلانات ممولة",
   "cat": "تسويق رقمي",
   "co": "[شركة]",
   "city": "المعادي",
   "type": "دوام كامل",
   "place": "هجين",
   "exp": "2+ سنين",
   "fit": "عندك 2 من 2 شروط أساسية",
   "gap": "",
   "ago": "من أسبوع"
  },
  {
   "ini": "س",
   "title": "سكرتير تنفيذي",
   "cat": "سكرتارية وإدارة",
   "co": "[شركة]",
   "city": "مدينة نصر",
   "type": "دوام كامل",
   "place": "من المكتب",
   "exp": "سنة+",
   "fit": "عندك 2 من 3 شروط أساسية",
   "gap": "بياناتك ناقصة: Office",
   "ago": "من أسبوع"
  }
 ]
};

export default function Screen() {
  const { jobs } = DATA;
  return (
<div dir="rtl" style={{"minHeight":"1300px","background":"#F7F7F5","fontFamily":"'IBM Plex Sans Arabic',system-ui,sans-serif","color":"#16181D"}}><header style={{"background":"#fff","borderBottom":"1px solid #E3E4E0"}}><div style={{"maxWidth":"1200px","margin":"0 auto","padding":"14px 24px","display":"flex","flexWrap":"wrap","alignItems":"center","gap":"20px"}}><Link href="/screens/home" style={{"fontSize":"22px","fontWeight":"700","color":"#16181D"}}>[اسم الموقع]</Link><form style={{"flex":"1 1 420px","display":"flex","gap":"8px","flexWrap":"wrap"}}><label style={{"flex":"2 1 200px"}}><span style={{"position":"absolute","width":"1px","height":"1px","overflow":"hidden"}}>الوظيفة</span><input type="text" defaultValue="علاقات عامة" style={{"width":"100%","boxSizing":"border-box","font":"inherit","padding":"10px 14px","border":"1px solid #D3D5D0","borderRadius":"10px"}} /></label><label style={{"flex":"1 1 140px"}}><span style={{"position":"absolute","width":"1px","height":"1px","overflow":"hidden"}}>المكان</span><input type="text" defaultValue="القاهرة" style={{"width":"100%","boxSizing":"border-box","font":"inherit","padding":"10px 14px","border":"1px solid #D3D5D0","borderRadius":"10px"}} /></label><button type="button" style={{"font":"inherit","fontWeight":"600","padding":"10px 20px","border":"0","borderRadius":"10px","background":"#0F766E","color":"#fff"}}>ابحث</button></form><a href="#" style={{"padding":"10px 14px","borderRadius":"10px","border":"1px solid #D3D5D0","color":"#16181D"}}>حسابي</a></div></header><div style={{"maxWidth":"1200px","margin":"0 auto","padding":"28px 24px","display":"flex","flexWrap":"wrap","gap":"24px","alignItems":"flex-start"}}><aside style={{"flex":"1 1 240px","maxWidth":"280px","background":"#fff","border":"1px solid #E3E4E0","borderRadius":"14px","padding":"20px","display":"flex","flexDirection":"column","gap":"20px"}}><div style={{"display":"flex","justifyContent":"space-between","alignItems":"center"}}><strong style={{"fontSize":"17px"}}>فلترة</strong><button type="button" style={{"font":"inherit","fontSize":"14px","border":"0","background":"none","color":"#0F766E"}}>مسح الكل</button></div><fieldset style={{"border":"0","padding":"0","margin":"0","display":"flex","flexDirection":"column","gap":"8px"}}><legend style={{"fontWeight":"600","marginBottom":"8px"}}>التخصص</legend><span style={{"fontSize":"12px","fontWeight":"700","color":"#0F766E"}}>ديجيتال وماركتنج وAI</span><label style={{"display":"flex","gap":"8px","alignItems":"center"}}><input type="checkbox" /> سوشيال ميديا</label><label style={{"display":"flex","gap":"8px","alignItems":"center"}}><input type="checkbox" /> كتابة محتوى</label><label style={{"display":"flex","gap":"8px","alignItems":"center"}}><input type="checkbox" /> ديزاين وموشن</label><label style={{"display":"flex","gap":"8px","alignItems":"center"}}><input type="checkbox" /> تسويق رقمي وإعلانات</label><label style={{"display":"flex","gap":"8px","alignItems":"center"}}><input type="checkbox" /> أتمتة وأدوات AI</label><label style={{"display":"flex","gap":"8px","alignItems":"center"}}><input type="checkbox" /> تسويق عام</label><span style={{"fontSize":"12px","fontWeight":"700","color":"#4A4F57","marginTop":"4px"}}>وظايف المكتب</span><label style={{"display":"flex","gap":"8px","alignItems":"center"}}><input type="checkbox" /> سكرتارية وإدارة</label><label style={{"display":"flex","gap":"8px","alignItems":"center"}}><input type="checkbox" /> أوفيس مانجر</label><label style={{"display":"flex","gap":"8px","alignItems":"center"}}><input type="checkbox" /> موارد بشرية</label><label style={{"display":"flex","gap":"8px","alignItems":"center"}}><input type="checkbox" /> حسابات</label><label style={{"display":"flex","gap":"8px","alignItems":"center"}}><input type="checkbox" /> مبيعات</label><label style={{"display":"flex","gap":"8px","alignItems":"center"}}><input type="checkbox" /> خدمة عملاء</label></fieldset><fieldset style={{"border":"0","padding":"0","margin":"0","display":"flex","flexDirection":"column","gap":"8px"}}><legend style={{"fontWeight":"600","marginBottom":"8px"}}>المدينة</legend><label style={{"display":"flex","gap":"8px","alignItems":"center"}}><input type="checkbox" defaultChecked /> القاهرة <span style={{"marginRight":"auto","color":"#4A4F57","fontSize":"13px"}}>(124)</span></label><label style={{"display":"flex","gap":"8px","alignItems":"center"}}><input type="checkbox" /> الجيزة <span style={{"marginRight":"auto","color":"#4A4F57","fontSize":"13px"}}>(58)</span></label><label style={{"display":"flex","gap":"8px","alignItems":"center"}}><input type="checkbox" /> الإسكندرية <span style={{"marginRight":"auto","color":"#4A4F57","fontSize":"13px"}}>(21)</span></label></fieldset><fieldset style={{"border":"0","padding":"0","margin":"0","display":"flex","flexDirection":"column","gap":"8px"}}><legend style={{"fontWeight":"600","marginBottom":"8px"}}>نوع الدوام</legend><label style={{"display":"flex","gap":"8px","alignItems":"center"}}><input type="checkbox" defaultChecked /> دوام كامل</label><label style={{"display":"flex","gap":"8px","alignItems":"center"}}><input type="checkbox" /> دوام جزئي</label><label style={{"display":"flex","gap":"8px","alignItems":"center"}}><input type="checkbox" /> فريلانس / مشروع</label></fieldset><fieldset style={{"border":"0","padding":"0","margin":"0","display":"flex","flexDirection":"column","gap":"8px"}}><legend style={{"fontWeight":"600","marginBottom":"8px"}}>مكان العمل</legend><label style={{"display":"flex","gap":"8px","alignItems":"center"}}><input type="checkbox" /> من المكتب</label><label style={{"display":"flex","gap":"8px","alignItems":"center"}}><input type="checkbox" /> عن بُعد</label><label style={{"display":"flex","gap":"8px","alignItems":"center"}}><input type="checkbox" /> هجين</label></fieldset><fieldset style={{"border":"0","padding":"0","margin":"0","display":"flex","flexDirection":"column","gap":"8px"}}><legend style={{"fontWeight":"600","marginBottom":"8px"}}>سنين الخبرة</legend><label style={{"display":"flex","gap":"8px","alignItems":"center"}}><input type="radio" name="exp" /> أقل من سنة</label><label style={{"display":"flex","gap":"8px","alignItems":"center"}}><input type="radio" name="exp" defaultChecked /> 1 – 3 سنين</label><label style={{"display":"flex","gap":"8px","alignItems":"center"}}><input type="radio" name="exp" /> 3 – 5 سنين</label><label style={{"display":"flex","gap":"8px","alignItems":"center"}}><input type="radio" name="exp" /> أكتر من 5</label></fieldset><div style={{"padding":"12px","borderRadius":"10px","background":"#FFF6E8","fontSize":"14px","lineHeight":"1.6","color":"#5B3A0A"}}>فعّل تنبيه SMS للبحث ده. بموافقة منفصلة، وتقدر توقفه في أي وقت.</div></aside><main style={{"flex":"999 1 560px","minWidth":"0","display":"flex","flexDirection":"column","gap":"14px"}}><div style={{"display":"flex","justifyContent":"space-between","alignItems":"center","flexWrap":"wrap","gap":"12px"}}><div><h1 style={{"margin":"0","fontSize":"24px"}}>وظايف ديجيتال وماركتنج في القاهرة</h1><div style={{"color":"#4A4F57","fontSize":"14px"}}>[عدد] وظيفة <span style={{"fontSize":"11px","fontWeight":"700","padding":"2px 8px","borderRadius":"6px","background":"#FFF1DB","color":"#7A4A06","verticalAlign":"middle","marginRight":"8px"}}>بيانات توضيحية</span></div></div><label style={{"display":"flex","gap":"8px","alignItems":"center","fontSize":"14px"}}>ترتيب حسب
<select style={{"font":"inherit","padding":"8px 10px","border":"1px solid #D3D5D0","borderRadius":"8px","background":"#fff"}}><option>الأنسب ليك</option><option>الأحدث</option></select></label></div>{(jobs ?? []).map((j: any, _i: number) => (<Fragment key={_i}><Link href="/screens/job-details" style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"14px","padding":"20px","display":"flex","flexWrap":"wrap","gap":"16px","alignItems":"flex-start","color":"#16181D"}}><div style={{"width":"52px","height":"52px","borderRadius":"12px","background":"#ECF6F4","color":"#0F766E","display":"flex","alignItems":"center","justifyContent":"center","fontWeight":"700","fontSize":"20px"}}>{j.ini}</div><div style={{"flex":"1 1 300px","display":"flex","flexDirection":"column","gap":"6px"}}><div style={{"fontWeight":"600","fontSize":"18px"}}>{j.title}</div><div style={{"fontSize":"14px","color":"#4A4F57"}}>{j.co} · {j.city}</div><div style={{"display":"flex","flexWrap":"wrap","gap":"6px","fontSize":"13px"}}><span style={{"padding":"3px 10px","borderRadius":"6px","background":"#F1F2EF"}}>{j.type}</span><span style={{"padding":"3px 10px","borderRadius":"6px","background":"#F1F2EF"}}>{j.place}</span><span style={{"padding":"3px 10px","borderRadius":"6px","background":"#F1F2EF"}}>{j.exp}</span></div><div style={{"fontSize":"13px","color":"#0F766E","fontWeight":"600"}}>{j.fit} <span style={{"color":"#7A4A06","fontWeight":"500"}}>{j.gap}</span></div></div><div style={{"display":"flex","flexDirection":"column","alignItems":"flex-end","gap":"8px"}}><span style={{"padding":"4px 10px","borderRadius":"20px","background":"#F1F2EF","color":"#33373D","fontSize":"12px","fontWeight":"600"}}>{j.cat}</span><span style={{"fontSize":"13px","color":"#4A4F57"}}>{j.ago}</span></div></Link></Fragment>))}<nav style={{"display":"flex","gap":"6px","justifyContent":"center","paddingTop":"8px"}} aria-label="الصفحات"><a href="#" style={{"padding":"8px 14px","borderRadius":"8px","background":"#0F766E","color":"#fff"}}>1</a><a href="#" style={{"padding":"8px 14px","borderRadius":"8px","background":"#fff","border":"1px solid #E3E4E0","color":"#16181D"}}>2</a><a href="#" style={{"padding":"8px 14px","borderRadius":"8px","background":"#fff","border":"1px solid #E3E4E0","color":"#16181D"}}>3</a></nav></main></div></div>
  );
}
