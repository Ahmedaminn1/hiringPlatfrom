/* eslint-disable */
// Generated from docs/product/source/3-First-90-Days/screens/H90OfferAccept.html. Sample data is from the design.
import { Fragment } from 'react';
import Link from 'next/link';
import { css } from '../css';

export const metadata = { title: "المرشح · قبول العرض والاستلام" };

const DATA: Record<string, any> = {
 "pending": true,
 "accepted": false,
 "declined": false,
 "docs": [
  {
   "t": "صورة البطاقة",
   "s": "اترفعت",
   "c": "#14532D",
   "dot": "width:10px;height:10px;border-radius:50%;flex:none;background:#0F766E"
  },
  {
   "t": "شهادة المؤهل",
   "s": "اترفعت",
   "c": "#14532D",
   "dot": "width:10px;height:10px;border-radius:50%;flex:none;background:#0F766E"
  },
  {
   "t": "شهادة الميلاد",
   "s": "مطلوبة",
   "c": "#92400E",
   "dot": "width:10px;height:10px;border-radius:50%;flex:none;background:#F59E0B"
  },
  {
   "t": "الفيش الجنائي",
   "s": "مطلوبة",
   "c": "#92400E",
   "dot": "width:10px;height:10px;border-radius:50%;flex:none;background:#F59E0B"
  },
  {
   "t": "صورة شخصية",
   "s": "مطلوبة",
   "c": "#92400E",
   "dot": "width:10px;height:10px;border-radius:50%;flex:none;background:#F59E0B"
  }
 ]
};

export default function Screen() {
  const { accepted, declined, docs, pending } = DATA;
  return (
<div dir="rtl" style={{"width":"390px","height":"900px","boxSizing":"border-box","padding":"24px 20px","background":"#F7F7F5","fontFamily":"'IBM Plex Sans Arabic',system-ui,sans-serif","color":"#16181D","display":"flex","flexDirection":"column","gap":"14px"}}><div style={{"background":"#E8EEF0","borderRadius":"14px","padding":"12px","fontSize":"13px","lineHeight":"1.7","color":"#33373D"}}><strong>SMS:</strong> [اسم الموقع]: مبروك! عندك عرض شغل من [شركة]. شوفه من هنا: [رابط قصير]</div>{(pending) ? (<><div style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","padding":"16px","display":"flex","flexDirection":"column","gap":"10px","fontSize":"14px","lineHeight":"1.8"}}><div style={{"fontSize":"13px","fontWeight":"600","color":"#0F766E"}}>عرض شغل · ينتهي [التاريخ]</div><strong style={{"fontSize":"18px"}}>مسؤول مبيعات — معرض</strong><div style={{"background":"#F7F7F5","borderRadius":"10px","padding":"10px 12px"}}>[شركة] · مدينة نصر<br />البداية: [التاريخ]<br />المرتب: [س] جنيه صافي + عمولة<br />السبت–الخميس · 9 ص – 5 م<br />فترة تجربة 3 شهور</div><a href="#" style={{"fontSize":"13px"}}>اقرا الخطاب كامل</a></div><div style={{"display":"flex","flexDirection":"column","gap":"8px"}}><button type="button" style={{"font":"inherit","fontSize":"17px","fontWeight":"700","padding":"14px","border":"0","borderRadius":"14px","background":"#0F766E","color":"#fff"}}>أقبل العرض</button><button type="button" style={{"font":"inherit","fontSize":"15px","padding":"12px","border":"1px solid #D3D5D0","borderRadius":"14px","background":"#fff"}}>أعتذر</button><span style={{"fontSize":"12px","color":"#4A4F57","textAlign":"center"}}>عندك سؤال؟ <a href="#">كلّم الشركة</a></span></div></>) : null}{(accepted) ? (<><div style={{"background":"#E6F4EA","borderRadius":"16px","padding":"14px","color":"#14532D"}}><strong style={{"fontSize":"17px"}}>مبروك! قبلت العرض</strong><div style={{"fontSize":"14px"}}>جهّز الحاجات دي قبل أول يوم:</div></div><div style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","padding":"6px 14px","display":"flex","flexDirection":"column"}}>{(docs ?? []).map((d: any, _i: number) => (<Fragment key={_i}><div style={{"display":"flex","gap":"10px","alignItems":"center","padding":"10px 0","borderBottom":"1px solid #EDEEEB","fontSize":"14px"}}><span style={css(`${d.dot ?? ''}`)}></span><span style={{"flex":"1"}}>{d.t}</span><span style={css(`font-size:12px;color:${d.c ?? ''}`)}>{d.s}</span></div></Fragment>))}</div><button type="button" style={{"font":"inherit","fontWeight":"600","padding":"12px","border":"0","borderRadius":"12px","background":"#0F766E","color":"#fff"}}>ارفع مستند</button><div style={{"fontSize":"12px","color":"#4A4F57","lineHeight":"1.7"}}>مستنداتك متشفرة، وبيشوفها مسؤول التوظيف في [شركة] بس. بتتمسح من المنصة بعد [مدة] لأن الشركة بتحتفظ بالأصل.</div></>) : null}{(declined) ? (<><div style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","padding":"16px","fontSize":"14px","lineHeight":"1.8","display":"flex","flexDirection":"column","gap":"8px"}}><strong style={{"fontSize":"16px"}}>اتبعت اعتذارك للشركة</strong><label style={{"display":"flex","flexDirection":"column","gap":"6px"}}>تحب تقول السبب؟ (اختياري — بيساعد الشركة)<select style={{"font":"inherit","padding":"10px","border":"1px solid #D3D5D0","borderRadius":"10px","background":"#fff"}}><option>—</option><option>المرتب</option><option>المواعيد أو المكان</option><option>جالي عرض تاني</option><option>سبب شخصي</option></select></label><Link href="/screens/jobs">شوف وظايف تانية</Link></div></>) : null}</div>
  );
}
