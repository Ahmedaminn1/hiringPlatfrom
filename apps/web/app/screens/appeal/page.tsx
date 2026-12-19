/* eslint-disable */
// Generated from docs/product/source/1-Core/screens/Appeal.html. Sample data is from the design.
import { Fragment } from 'react';
import Link from 'next/link';
import { css } from '../css';

export const metadata = { title: "مراجعة واعتراض على نتيجة الذكاء الاصطناعي" };

const DATA: Record<string, any> = {
 "facts": [
  {
   "k": "سنين خبرة المبيعات",
   "v": "سنة ونص",
   "src": "CV — مستخرجة",
   "vs": ""
  },
  {
   "k": "المنطقة",
   "v": "مدينة نصر",
   "src": "أكدتها انت",
   "vs": ""
  },
  {
   "k": "خبرة ديكور أو مواد بناء",
   "v": "غير متحقق",
   "src": "—",
   "missing": true,
   "vs": "color:#92400E"
  },
  {
   "k": "المرتب المتوقع",
   "v": "[س] جنيه",
   "src": "أكدتها انت",
   "vs": ""
  },
  {
   "k": "إجابة سؤال الاعتراضات",
   "v": "دليل متوسط",
   "src": "المقابلة — سؤال 2",
   "vs": ""
  }
 ],
 "editing": false,
 "cur": {
  "k": "",
  "v": ""
 },
 "appeals": [
  {
   "what": "التفريغ — سؤال 4",
   "state": "قيد المراجعة",
   "note": "اتقدّم من يومين",
   "badge": "font-size:12px;font-weight:600;padding:2px 8px;border-radius:20px;background:#FFF1DB;color:#7A4A06"
  },
  {
   "what": "سنين الخبرة",
   "state": "اتقبل",
   "note": "اتعدلت من سنة لسنة ونص — الشركة اتبلغت",
   "badge": "font-size:12px;font-weight:600;padding:2px 8px;border-radius:20px;background:#E6F4EA;color:#14532D"
  }
 ]
};

export default function Screen() {
  const { appeals, cur, editing, facts } = DATA;
  return (
<div dir="rtl" style={{"minHeight":"1150px","background":"#F7F7F5","fontFamily":"'IBM Plex Sans Arabic',system-ui,sans-serif","color":"#16181D"}}><header style={{"background":"#fff","borderBottom":"1px solid #E3E4E0"}}><div style={{"maxWidth":"1100px","margin":"0 auto","padding":"16px 24px","display":"flex","flexWrap":"wrap","alignItems":"center","gap":"20px"}}><Link href="/screens/home" style={{"fontSize":"22px","fontWeight":"700","color":"#16181D"}}>[اسم الموقع]</Link><Link href="/screens/my-applications" style={{"fontSize":"15px"}}>→ طلباتي · مسؤول مبيعات — [شركة]</Link></div></header><div style={{"maxWidth":"1100px","margin":"0 auto","padding":"28px 24px","display":"flex","flexWrap":"wrap","gap":"20px","alignItems":"flex-start"}}><main style={{"flex":"999 1 560px","minWidth":"0","display":"flex","flexDirection":"column","gap":"18px"}}><div><h1 style={{"margin":"0","fontSize":"26px"}}>إزاي اتقرت بياناتك</h1><p style={{"margin":"6px 0 0","color":"#4A4F57","lineHeight":"1.7"}}>ده اللي الشركة شايفاه عنك. لو فيه حاجة غلط، صححها أو اعترض، وإنسان هيراجعها.</p></div><section style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","overflow":"hidden"}}><div style={{"display":"grid","gridTemplateColumns":"2fr 2fr 1fr 1fr","gap":"10px","padding":"12px 18px","background":"#F7F7F5","fontSize":"13px","fontWeight":"600","color":"#4A4F57"}}><span>المعلومة</span><span>اللي فهمناه</span><span>المصدر</span><span></span></div>{(facts ?? []).map((f: any, _i: number) => (<Fragment key={_i}><div style={{"display":"grid","gridTemplateColumns":"2fr 2fr 1fr 1fr","gap":"10px","padding":"14px 18px","borderTop":"1px solid #EDEEEB","fontSize":"14px","alignItems":"center"}}><span>{f.k}</span><span style={css(`${f.vs ?? ''}`)}>{f.v}</span><span style={{"fontSize":"12px","color":"#4A4F57"}}>{f.src}</span><button type="button" style={{"font":"inherit","fontSize":"13px","padding":"7px 10px","border":"1px solid #D3D5D0","borderRadius":"8px","background":"#fff"}}>صحّح</button></div></Fragment>))}</section>{(editing) ? (<><section style={{"background":"#fff","border":"2px solid #0F766E","borderRadius":"16px","padding":"20px","display":"flex","flexDirection":"column","gap":"12px"}}><strong>تصحيح: {cur.k}</strong><div style={{"fontSize":"14px","color":"#4A4F57"}}>اللي فهمناه: {cur.v}</div><label style={{"display":"flex","flexDirection":"column","gap":"6px","fontSize":"14px","fontWeight":"600"}}>الصح<input type="text" placeholder="اكتب المعلومة الصح" style={{"font":"inherit","fontWeight":"400","padding":"10px 12px","border":"1px solid #D3D5D0","borderRadius":"10px"}} /></label><label style={{"display":"flex","flexDirection":"column","gap":"6px","fontSize":"14px","fontWeight":"600"}}>إثبات (اختياري)<span style={{"fontWeight":"400","color":"#4A4F57","fontSize":"13px"}}>شهادة خبرة، عقد، أو أي مستند</span><input type="file" style={{"font":"inherit","fontSize":"13px"}} /></label><div style={{"fontSize":"13px","color":"#4A4F57"}}>بيتعلّم «صححه المرشح» لحد ما يتراجع، والشركة بتتبلغ بالتعديل.</div><div style={{"display":"flex","gap":"10px"}}><button type="button" style={{"font":"inherit","fontWeight":"600","padding":"10px 18px","border":"0","borderRadius":"10px","background":"#0F766E","color":"#fff"}}>ابعت التصحيح</button><button type="button" style={{"font":"inherit","padding":"10px 18px","border":"1px solid #D3D5D0","borderRadius":"10px","background":"#fff"}}>إلغاء</button></div></section></>) : null}<section style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","padding":"20px","display":"flex","flexDirection":"column","gap":"12px"}}><h2 style={{"margin":"0","fontSize":"18px"}}>اعتراض على نتيجة أو طلب مراجعة بشرية</h2><fieldset style={{"border":"0","padding":"0","margin":"0","display":"flex","flexDirection":"column","gap":"8px","fontSize":"14px"}}><legend style={{"fontWeight":"600","marginBottom":"8px"}}>على إيه؟</legend><label style={{"display":"flex","gap":"8px","alignItems":"center"}}><input type="radio" name="ap" /> تقييم إجابة في المقابلة الصوتية</label><label style={{"display":"flex","gap":"8px","alignItems":"center"}}><input type="radio" name="ap" /> التفريغ (الكلام اتكتب غلط)</label><label style={{"display":"flex","gap":"8px","alignItems":"center"}}><input type="radio" name="ap" /> تقييم المهمة العملية</label><label style={{"display":"flex","gap":"8px","alignItems":"center"}}><input type="radio" name="ap" /> عايز إنسان يراجع طلبي كله</label></fieldset><label style={{"display":"flex","flexDirection":"column","gap":"6px","fontSize":"14px","fontWeight":"600"}}>اشرح<textarea rows={3} style={{"font":"inherit","fontWeight":"400","padding":"10px 12px","border":"1px solid #D3D5D0","borderRadius":"10px"}}></textarea></label><button type="button" style={{"font":"inherit","fontWeight":"600","padding":"11px","border":"0","borderRadius":"10px","background":"#0F766E","color":"#fff"}}>ابعت الاعتراض</button><div style={{"fontSize":"13px","color":"#4A4F57"}}>بيوصلك رد مكتوب خلال [5] أيام عمل. الاعتراض مابيأثرش سلبًا على طلبك.</div></section></main><aside style={{"flex":"1 1 280px","maxWidth":"340px","display":"flex","flexDirection":"column","gap":"14px"}}><div style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","padding":"18px","display":"flex","flexDirection":"column","gap":"10px"}}><strong>اعتراضاتي</strong>{(appeals ?? []).map((a: any, _i: number) => (<Fragment key={_i}><div style={{"border":"1px solid #EDEEEB","borderRadius":"12px","padding":"12px","display":"flex","flexDirection":"column","gap":"4px","fontSize":"14px"}}><div style={{"display":"flex","justifyContent":"space-between","gap":"8px"}}><span>{a.what}</span><span style={css(`${a.badge ?? ''}`)}>{a.state}</span></div><span style={{"fontSize":"13px","color":"#4A4F57"}}>{a.note}</span></div></Fragment>))}</div><div style={{"background":"#F4FAF9","borderRadius":"16px","padding":"18px","fontSize":"14px","lineHeight":"1.8","color":"#1F3D2A"}}><strong>مهم تعرفه</strong><br />
• الذكاء الاصطناعي مابيرفضش حد — بيرتّب ويشرح بس.<br />
• المعلومة الناقصة مش بتتحسب ضدك.<br />
• صوتك ولهجتك مش بيتقيّموا، مضمون كلامك بس.
</div></aside></div></div>
  );
}
