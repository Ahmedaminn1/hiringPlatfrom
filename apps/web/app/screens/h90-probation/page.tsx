/* eslint-disable */
// Generated from docs/product/source/3-First-90-Days/screens/H90Probation.html. Sample data is from the design.
import { Fragment } from 'react';
import Link from 'next/link';
import { css } from '../css';

export const metadata = { title: "فترة التجربة وقرار التثبيت" };

const DATA: Record<string, any> = {
 "reviews": [
  {
   "day": "30",
   "v": "ماشي كويس",
   "badge": "padding:3px 10px;border-radius:20px;font-size:12px;font-weight:600;background:#E6F4EA;color:#14532D",
   "note": "اتعلم النظام بسرعة، ومحتاج يتعرف على الموردين.",
   "meta": "[المدير] · اتسجّل في معاده"
  },
  {
   "day": "60",
   "v": "جزئيًا",
   "badge": "padding:3px 10px;border-radius:20px;font-size:12px;font-weight:600;background:#FFF1DB;color:#7A4A06",
   "note": "قفل الشهر اتأخر يومين، اتكلمنا وفيه تحسن.",
   "meta": "[المدير] · اتأخر 3 أيام"
  },
  {
   "day": "90",
   "v": "ماشي كويس",
   "badge": "padding:3px 10px;border-radius:20px;font-size:12px;font-weight:600;background:#E6F4EA;color:#14532D",
   "note": "قفل الشهر في معاده، وتسوية الموردين خلصت.",
   "meta": "[المدير] · النهارده"
  }
 ],
 "targets": [
  {
   "n": "أيوه",
   "style": "font:inherit;font-size:14px;padding:10px 16px;border-radius:10px;border:0;background:#16181D;color:#fff;cursor:pointer"
  },
  {
   "n": "جزئيًا",
   "style": "font:inherit;font-size:14px;padding:10px 16px;border-radius:10px;border:1px solid #D3D5D0;background:#fff;cursor:pointer"
  },
  {
   "n": "لأ",
   "style": "font:inherit;font-size:14px;padding:10px 16px;border-radius:10px;border:1px solid #D3D5D0;background:#fff;cursor:pointer"
  }
 ],
 "opts": [
  {
   "n": "تثبيت",
   "style": "font:inherit;font-size:14px;padding:10px 16px;border-radius:10px;border:0;background:#16181D;color:#fff;cursor:pointer"
  },
  {
   "n": "إنهاء خلال التجربة",
   "style": "font:inherit;font-size:14px;padding:10px 16px;border-radius:10px;border:1px solid #D3D5D0;background:#fff;cursor:pointer"
  }
 ],
 "isEnd": false
};

export default function Screen() {
  const { isEnd, opts, reviews, targets } = DATA;
  return (
<div dir="rtl" style={{"minHeight":"1200px","background":"#F4F5F3","fontFamily":"'IBM Plex Sans Arabic',system-ui,sans-serif","color":"#16181D"}}><div style={{"display":"flex","flexWrap":"wrap","minHeight":"1200px"}}><nav style={{"flex":"1 1 220px","maxWidth":"240px","background":"#0F3D3A","color":"#fff","padding":"24px 16px","display":"flex","flexDirection":"column","gap":"6px"}} aria-label="قائمة صاحب العمل"><Link href="/screens" style={{"fontSize":"21px","fontWeight":"700","color":"#fff","padding":"0 10px 18px"}}>[اسم الموقع]</Link><Link href="/screens/v2-dashboard" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>الرئيسية</Link><Link href="/screens/v2-post-job" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>نشر وظيفة</Link><Link href="/screens/v2-shortlist" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>القايمة المختصرة</Link><Link href="/screens/h90-employees" style={{"padding":"11px 12px","borderRadius":"10px","background":"#1B5A55","color":"#fff","fontWeight":"600"}}>الموظفين الجداد <span style={{"fontSize":"11px","padding":"1px 6px","borderRadius":"6px","background":"#F59E0B","color":"#16181D","marginRight":"4px"}}>جديد</span></Link><Link href="/screens/in-tracker" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>التدريب المدفوع</Link><Link href="/screens/talent-pool" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>بنك المواهب</Link><Link href="/screens/settings" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>الإعدادات</Link></nav><main style={{"flex":"999 1 560px","minWidth":"0","padding":"28px","display":"flex","flexDirection":"column","gap":"18px"}}><div><Link href="/screens/h90-employees" style={{"fontSize":"14px"}}>→ الموظفين الجداد</Link><h1 style={{"margin":"6px 0 0","fontSize":"26px"}}>فترة تجربة [موظف 4] · محاسب</h1><div style={{"color":"#4A4F57","fontSize":"14px"}}>يوم 88 من 90 · المدير المباشر: [المدير] · اتعيّن من المنصة</div></div><div style={{"display":"grid","gridTemplateColumns":"repeat(auto-fit,minmax(220px,1fr))","gap":"12px"}}>{(reviews ?? []).map((r: any, _i: number) => (<Fragment key={_i}><div style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","padding":"16px","display":"flex","flexDirection":"column","gap":"8px"}}><div style={{"display":"flex","justifyContent":"space-between","alignItems":"center"}}><strong>تقييم يوم {r.day}</strong><span style={css(`${r.badge ?? ''}`)}>{r.v}</span></div><div style={{"fontSize":"14px","lineHeight":"1.7","color":"#33373D"}}>{r.note}</div><div style={{"fontSize":"12px","color":"#6B7078"}}>{r.meta}</div></div></Fragment>))}</div><section style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","padding":"20px","display":"flex","flexDirection":"column","gap":"12px"}}><h2 style={{"margin":"0","fontSize":"18px"}}>الأهداف المتفق عليها في العرض</h2><div style={{"fontSize":"14px","lineHeight":"1.8"}}>[قفل الحسابات الشهرية قبل يوم 5] · [تسوية حسابات الموردين]</div><div style={{"display":"flex","gap":"8px","flexWrap":"wrap","fontSize":"14px"}}><span>اتحققت؟</span>{(targets ?? []).map((t: any, _i: number) => (<Fragment key={_i}><button type="button" style={css(`${t.style ?? ''}`)}>{t.n}</button></Fragment>))}</div></section><section style={{"background":"#fff","border":"2px solid #0F766E","borderRadius":"16px","padding":"20px","display":"flex","flexDirection":"column","gap":"14px"}}><div style={{"display":"flex","justifyContent":"space-between","alignItems":"center","flexWrap":"wrap","gap":"8px"}}><h2 style={{"margin":"0","fontSize":"18px"}}>القرار النهائي</h2><span style={{"fontSize":"13px","color":"#7A4A06","background":"#FFF1DB","padding":"4px 10px","borderRadius":"8px"}}>لازم قبل آخر يوم في التجربة: [التاريخ]</span></div><div style={{"fontSize":"13px","color":"#4A4F57","lineHeight":"1.7"}}>قانون العمل 14 لسنة 2025: التجربة 3 شهور بحد أقصى ومرة واحدة بس عند نفس صاحب العمل، فمفيش «تمديد». لو محتاج وقت أكتر، القرار لازم يتاخد قبل ما المدة تخلص.</div><div style={{"display":"flex","gap":"10px","flexWrap":"wrap"}}>{(opts ?? []).map((o: any, _i: number) => (<Fragment key={_i}><button type="button" style={css(`${o.style ?? ''}`)}>{o.n}</button></Fragment>))}</div>{(isEnd) ? (<><label style={{"display":"flex","flexDirection":"column","gap":"6px","fontSize":"14px","fontWeight":"600"}}>السبب (إجباري)<select style={{"font":"inherit","fontWeight":"400","padding":"10px","border":"1px solid #D3D5D0","borderRadius":"10px","background":"#fff"}}><option>الأداء</option><option>الالتزام بالمواعيد</option><option>عدم توافق مع الفريق</option><option>الموظف اختار يمشي</option><option>سبب تاني</option></select></label></>) : null}<label style={{"display":"flex","flexDirection":"column","gap":"6px","fontSize":"14px","fontWeight":"600"}}>ملاحظة (اختياري)<textarea rows={2} style={{"font":"inherit","fontWeight":"400","padding":"10px","border":"1px solid #D3D5D0","borderRadius":"10px"}}></textarea></label><div style={{"background":"#F7F7F5","borderRadius":"10px","padding":"10px 12px","fontSize":"13px","color":"#4A4F57","lineHeight":"1.7"}}>القرار ده بيملا تقييم الـ 90 يوم أوتوماتيك. التقييمات للقياس الداخلي بس، ومابتظهرش لأي شركة تانية ومابتأثرش على ترتيب الموظف في وظايف تانية.</div><button type="button" style={{"font":"inherit","fontWeight":"700","padding":"12px 20px","border":"0","borderRadius":"10px","background":"#0F766E","color":"#fff","alignSelf":"flex-start"}}>سجّل القرار</button></section></main></div></div>
  );
}
