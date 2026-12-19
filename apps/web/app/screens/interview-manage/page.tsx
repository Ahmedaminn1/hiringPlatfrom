/* eslint-disable */
// Generated from docs/product/source/1-Core/screens/InterviewManage.html. Sample data is from the design.
import { Fragment } from 'react';
import Link from 'next/link';

export const metadata = { title: "إدارة المقابلة من لينك SMS" };

const DATA: Record<string, any> = {
 "choosing": true,
 "chooseTitle": "اختار ميعاد يناسبك",
 "confirmed": false,
 "cancelled": false,
 "slot": "",
 "slots": [
  {
   "t": "الأحد 1 ديسمبر · 11 ص"
  },
  {
   "t": "الأحد 1 ديسمبر · 1 م"
  },
  {
   "t": "الاتنين 2 ديسمبر · 12 م"
  }
 ]
};

export default function Screen() {
  const { cancelled, chooseTitle, choosing, confirmed, slot, slots } = DATA;
  return (
<div dir="rtl" style={{"width":"390px","height":"900px","boxSizing":"border-box","padding":"24px 20px","background":"#F7F7F5","fontFamily":"'IBM Plex Sans Arabic',system-ui,sans-serif","color":"#16181D","display":"flex","flexDirection":"column","gap":"14px"}}><div style={{"background":"#E8EEF0","borderRadius":"14px","padding":"12px","fontSize":"13px","lineHeight":"1.7","color":"#33373D"}}><strong>SMS:</strong> [اسم الموقع]: مقابلتك مع [شركة] — مسؤول مبيعات. اختار ميعاد أو أكّد من هنا: [رابط قصير]
</div><div style={{"fontSize":"12px","color":"#4A4F57","textAlign":"center"}}>فتحت اللينك ↓ (من غير تسجيل دخول)</div><div style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","padding":"16px","display":"flex","flexDirection":"column","gap":"6px"}}><div style={{"fontSize":"13px","fontWeight":"600","color":"#0F766E"}}>مقابلة · مسؤول مبيعات — معرض</div><strong style={{"fontSize":"18px"}}>[شركة] · مدينة نصر</strong><span style={{"fontSize":"13px","color":"#4A4F57"}}>مقابلة شخصية · حوالي 30 دقيقة · اسأل على [الاسم]</span></div>{(choosing) ? (<><div style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","padding":"16px","display":"flex","flexDirection":"column","gap":"8px"}}><strong>{chooseTitle}</strong>{(slots ?? []).map((s: any, _i: number) => (<Fragment key={_i}><button type="button" style={{"font":"inherit","fontSize":"15px","padding":"12px","border":"1px solid #D3D5D0","borderRadius":"10px","background":"#fff","textAlign":"right"}}>{s.t}</button></Fragment>))}<button type="button" style={{"font":"inherit","fontSize":"14px","padding":"10px","border":"1px dashed #D3D5D0","borderRadius":"10px","background":"#fff","color":"#0F766E"}}>المواعيد دي مش مناسبة — اقترح ميعاد</button></div></>) : null}{(confirmed) ? (<><div style={{"background":"#E6F4EA","borderRadius":"16px","padding":"16px","display":"flex","flexDirection":"column","gap":"6px","color":"#14532D"}}><strong style={{"fontSize":"17px"}}>مؤكدة: {slot}</strong><span style={{"fontSize":"14px"}}>العنوان: [العنوان] · <a href="#">افتح الخريطة</a></span><span style={{"fontSize":"13px"}}>هنفكّرك قبلها بيوم وبساعتين بـ SMS.</span></div><div style={{"display":"grid","gridTemplateColumns":"repeat(2,minmax(0,1fr))","gap":"8px"}}><button type="button" style={{"font":"inherit","fontSize":"14px","padding":"12px","border":"1px solid #D3D5D0","borderRadius":"10px","background":"#fff"}}>غيّر الميعاد</button><button type="button" style={{"font":"inherit","fontSize":"14px","padding":"12px","border":"1px solid #F0C2BD","borderRadius":"10px","background":"#fff","color":"#B42318"}}>مش هقدر أحضر</button></div></>) : null}{(cancelled) ? (<><div style={{"background":"#FDF3F2","borderRadius":"16px","padding":"16px","display":"flex","flexDirection":"column","gap":"8px","color":"#5C2A26","fontSize":"14px","lineHeight":"1.7"}}><strong style={{"fontSize":"16px"}}>تم إلغاء حضورك</strong>
الشركة اتبلغت. طلبك على الوظيفة لسه موجود لو حبيت تحدد ميعاد تاني.
<button type="button" style={{"font":"inherit","fontSize":"14px","padding":"10px","border":"1px solid #D3D5D0","borderRadius":"10px","background":"#fff"}}>حدد ميعاد تاني</button></div></>) : null}<div style={{"marginTop":"auto","fontSize":"12px","color":"#6B7078","lineHeight":"1.7"}}>اللينك ده ليك انت بس، وبينتهي بعد المقابلة. مفيش بيانات شخصية في اللينك نفسه. <Link href="/screens/my-applications">كل طلباتي</Link></div></div>
  );
}
