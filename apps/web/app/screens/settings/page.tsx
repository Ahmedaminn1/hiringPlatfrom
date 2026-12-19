/* eslint-disable */
// Generated from docs/product/source/1-Core/screens/Settings.html. Sample data is from the design.
import { Fragment } from 'react';
import Link from 'next/link';

export const metadata = { title: "إعدادات الشركة والفريق" };

const DATA: Record<string, any> = {
 "team": [
  {
   "ini": "ر",
   "name": "[المدير]",
   "mail": "[email]",
   "role": "مدير",
   "jobs": "كل الوظايف",
   "last": "دلوقتي"
  },
  {
   "ini": "م",
   "name": "[مسؤول توظيف]",
   "mail": "[email]",
   "role": "مسؤول توظيف",
   "jobs": "3 وظايف",
   "last": "من ساعة"
  },
  {
   "ini": "أ",
   "name": "[مدير قسم]",
   "mail": "[email]",
   "role": "مدير قسم (مشاهدة وتقييم)",
   "jobs": "مطور أعمال",
   "last": "من يومين"
  }
 ],
 "stages": [
  "الوارد",
  "فرز تليفوني",
  "مقابلة HR",
  "مقابلة فنية",
  "عرض",
  "اتعيّن"
 ]
};

export default function Screen() {
  const { stages, team } = DATA;
  return (
<div dir="rtl" style={{"minHeight":"1200px","background":"#F4F5F3","fontFamily":"'IBM Plex Sans Arabic',system-ui,sans-serif","color":"#16181D"}}><div style={{"display":"flex","flexWrap":"wrap","minHeight":"1200px"}}><nav style={{"flex":"1 1 220px","maxWidth":"240px","background":"#0F3D3A","color":"#fff","padding":"24px 16px","display":"flex","flexDirection":"column","gap":"6px"}} aria-label="قائمة صاحب العمل"><Link href="/screens" style={{"fontSize":"21px","fontWeight":"700","color":"#fff","padding":"0 10px 18px"}}>[اسم الموقع]</Link><Link href="/screens/v2-dashboard" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>الرئيسية</Link><Link href="/screens/applicants" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>الوظائف والمتقدمين</Link><Link href="/screens/talent-pool" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>بنك المواهب</Link><Link href="/screens/settings" style={{"padding":"11px 12px","borderRadius":"10px","background":"#1C5A55","color":"#fff","fontWeight":"600"}}>الفريق والإعدادات</Link></nav><main style={{"flex":"999 1 560px","minWidth":"0","padding":"28px","display":"flex","flexDirection":"column","gap":"18px"}}><h1 style={{"margin":"0","fontSize":"26px"}}>الإعدادات</h1><nav style={{"display":"flex","gap":"4px","borderBottom":"1px solid #E3E4E0","fontSize":"15px","flexWrap":"wrap"}} aria-label="أقسام الإعدادات"><a href="#" style={{"padding":"10px 16px","color":"#4A4F57"}}>بيانات الشركة</a><a href="#" style={{"padding":"10px 16px","borderBottom":"3px solid #0F766E","fontWeight":"600"}}>الفريق والصلاحيات</a><a href="#" style={{"padding":"10px 16px","color":"#4A4F57"}}>مراحل التوظيف</a><a href="#" style={{"padding":"10px 16px","color":"#4A4F57"}}>الإشعارات</a><a href="#" style={{"padding":"10px 16px","color":"#4A4F57"}}>قوالب الرسائل</a></nav><section style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","padding":"22px","display":"flex","flexDirection":"column","gap":"14px"}}><div style={{"display":"flex","justifyContent":"space-between","alignItems":"center","flexWrap":"wrap","gap":"10px"}}><div><h2 style={{"margin":"0","fontSize":"19px"}}>أعضاء الفريق</h2><div style={{"fontSize":"14px","color":"#4A4F57"}}>3 من 5 مستخدمين في باقتك</div></div><button type="button" style={{"font":"inherit","fontWeight":"600","padding":"10px 16px","border":"0","borderRadius":"10px","background":"#0F766E","color":"#fff"}}>+ ادعو عضو</button></div><div style={{"overflowX":"auto"}}><table style={{"width":"100%","borderCollapse":"collapse","fontSize":"14px","minWidth":"620px"}}><thead><tr style={{"textAlign":"right","color":"#4A4F57"}}><th style={{"padding":"10px","fontWeight":"600"}}>العضو</th><th style={{"padding":"10px","fontWeight":"600"}}>الصلاحية</th><th style={{"padding":"10px","fontWeight":"600"}}>الوظايف</th><th style={{"padding":"10px","fontWeight":"600"}}>آخر دخول</th></tr></thead><tbody>{(team ?? []).map((m: any, _i: number) => (<Fragment key={_i}><tr style={{"borderTop":"1px solid #EDEEEB"}}><td style={{"padding":"12px 10px"}}><div style={{"display":"flex","gap":"10px","alignItems":"center"}}><span style={{"width":"36px","height":"36px","borderRadius":"50%","background":"#ECF6F4","color":"#0F766E","display":"flex","alignItems":"center","justifyContent":"center","fontWeight":"600"}}>{m.ini}</span><span><strong>{m.name}</strong><br /><span style={{"color":"#4A4F57","fontSize":"13px"}}>{m.mail}</span></span></div></td><td style={{"padding":"12px 10px"}}><label><span style={{"position":"absolute","width":"1px","height":"1px","overflow":"hidden"}}>الصلاحية</span><select style={{"font":"inherit","padding":"7px 10px","border":"1px solid #D3D5D0","borderRadius":"8px","background":"#fff"}}><option>{m.role}</option><option>مدير</option><option>مسؤول توظيف</option><option>مدير قسم (مشاهدة وتقييم)</option></select></label></td><td style={{"padding":"12px 10px"}}>{m.jobs}</td><td style={{"padding":"12px 10px","color":"#4A4F57"}}>{m.last}</td></tr></Fragment>))}</tbody></table></div></section><div style={{"display":"flex","flexWrap":"wrap","gap":"18px"}}><section style={{"flex":"1 1 320px","background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","padding":"22px","display":"flex","flexDirection":"column","gap":"10px","fontSize":"14px"}}><h2 style={{"margin":"0","fontSize":"18px"}}>الصلاحيات</h2><div style={{"display":"grid","gridTemplateColumns":"2fr 1fr 1fr 1fr","gap":"8px 6px","alignItems":"center"}}><span></span><strong style={{"textAlign":"center"}}>مدير</strong><strong style={{"textAlign":"center"}}>توظيف</strong><strong style={{"textAlign":"center"}}>قسم</strong><span>نشر وقفل وظايف</span><span style={{"textAlign":"center","color":"#0F766E"}}>✓</span><span style={{"textAlign":"center","color":"#0F766E"}}>✓</span><span style={{"textAlign":"center","color":"#9A9EA5"}}>—</span><span>فتح بروفايلات (رصيد)</span><span style={{"textAlign":"center","color":"#0F766E"}}>✓</span><span style={{"textAlign":"center","color":"#0F766E"}}>✓</span><span style={{"textAlign":"center","color":"#9A9EA5"}}>—</span><span>نقل المرشحين بين المراحل</span><span style={{"textAlign":"center","color":"#0F766E"}}>✓</span><span style={{"textAlign":"center","color":"#0F766E"}}>✓</span><span style={{"textAlign":"center","color":"#9A9EA5"}}>—</span><span>تقييم وملاحظات</span><span style={{"textAlign":"center","color":"#0F766E"}}>✓</span><span style={{"textAlign":"center","color":"#0F766E"}}>✓</span><span style={{"textAlign":"center","color":"#0F766E"}}>✓</span></div></section><section style={{"flex":"1 1 320px","background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","padding":"22px","display":"flex","flexDirection":"column","gap":"10px","fontSize":"14px"}}><h2 style={{"margin":"0","fontSize":"18px"}}>مراحل التوظيف الافتراضية</h2><div style={{"color":"#4A4F57"}}>بتتطبق على أي وظيفة جديدة، وتقدر تغيّرها لكل وظيفة.</div>{(stages ?? []).map((s: any, _i: number) => (<Fragment key={_i}><div style={{"display":"flex","gap":"10px","alignItems":"center","padding":"9px 12px","border":"1px solid #E3E4E0","borderRadius":"10px"}}><span style={{"color":"#9A9EA5"}} aria-hidden="true">⋮⋮</span><span style={{"flex":"1"}}>{s}</span><button type="button" style={{"font":"inherit","fontSize":"13px","border":"0","background":"none","color":"#0F766E"}}>تعديل</button></div></Fragment>))}<button type="button" style={{"font":"inherit","padding":"9px","border":"1px dashed #D3D5D0","borderRadius":"10px","background":"#fff","color":"#0F766E","fontWeight":"600"}}>+ ضيف مرحلة</button></section></div><section style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","padding":"22px","display":"flex","flexDirection":"column","gap":"10px","fontSize":"14px"}}><h2 style={{"margin":"0","fontSize":"18px"}}>الإشعارات</h2><label style={{"display":"flex","gap":"10px","alignItems":"center"}}><input type="checkbox" defaultChecked /> ملخص يومي بالإيميل (قايمة جاهزة، مقابلات ماتأكدتش، تقييمات مطلوبة)</label><label style={{"display":"flex","gap":"10px","alignItems":"center"}}><input type="checkbox" defaultChecked /> إيميل لما مرشح يقبل دعوة</label><label style={{"display":"flex","gap":"10px","alignItems":"center"}}><input type="checkbox" /> إشعار مع كل متقدم جديد</label></section><section style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","padding":"22px","display":"flex","flexDirection":"column","gap":"10px","fontSize":"14px"}}><div style={{"display":"flex","justifyContent":"space-between","alignItems":"center"}}><h2 style={{"margin":"0","fontSize":"18px"}}>سجل التغييرات</h2><a href="#" style={{"fontSize":"13px"}}>عرض الكل</a></div><div style={{"display":"grid","gridTemplateColumns":"1fr 2fr 1fr","gap":"8px","padding":"8px 0","borderTop":"1px solid #EDEEEB"}}><span>[مسؤول توظيف]</span><span>فتح بيانات تواصل [مرشح 1] — مسؤول مبيعات</span><span style={{"color":"#4A4F57"}}>من ساعة</span></div><div style={{"display":"grid","gridTemplateColumns":"1fr 2fr 1fr","gap":"8px","padding":"8px 0","borderTop":"1px solid #EDEEEB"}}><span>[المدير]</span><span>غيّر صلاحية [مدير قسم] لـ «مشاهدة وتقييم»</span><span style={{"color":"#4A4F57"}}>امبارح</span></div><div style={{"display":"grid","gridTemplateColumns":"1fr 2fr 1fr","gap":"8px","padding":"8px 0","borderTop":"1px solid #EDEEEB"}}><span>[مسؤول توظيف]</span><span>استبعد [مرشح 4] — السبب: المواعيد مش مناسبة</span><span style={{"color":"#4A4F57"}}>من يومين</span></div></section></main></div></div>
  );
}
