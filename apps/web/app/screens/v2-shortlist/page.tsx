/* eslint-disable */
// Generated from docs/product/source/1-Core/screens/V2Shortlist.html. Sample data is from the design.
import { Fragment } from 'react';
import Link from 'next/link';
import { css } from '../css';

export const metadata = { title: "النسخة 2 — القايمة المختصرة بالدليل" };

const DATA: Record<string, any> = {
 "list": [
  {
   "name": "[مرشح 1]",
   "line": "مبيعات 3 سنين · قدّم بـ CV",
   "mustTxt": "2/2 أساسي",
   "mbg": "#E6F4EA",
   "mfg": "#14532D",
   "style": "font:inherit;display:flex;gap:10px;align-items:center;padding:14px;border-radius:14px;background:#fff;cursor:pointer;color:#16181D;border:2px solid #0F766E"
  },
  {
   "name": "[مرشح 2]",
   "line": "خدمة عملاء 4 سنين · قدّم بصوت",
   "mustTxt": "2/2 أساسي",
   "mbg": "#E6F4EA",
   "mfg": "#14532D",
   "style": "font:inherit;display:flex;gap:10px;align-items:center;padding:14px;border-radius:14px;background:#fff;cursor:pointer;color:#16181D;border:1px solid #E3E4E0"
  },
  {
   "name": "[مرشح 3]",
   "line": "مبيعات 8 شهور · قدّم بـ CV",
   "mustTxt": "1/2 أساسي",
   "mbg": "#FFF1DB",
   "mfg": "#7A4A06",
   "style": "font:inherit;display:flex;gap:10px;align-items:center;padding:14px;border-radius:14px;background:#fff;cursor:pointer;color:#16181D;border:1px solid #E3E4E0"
  }
 ],
 "sel": {
  "name": "[مرشح 1]",
  "line": "مبيعات 3 سنين · قدّم بـ CV",
  "must": "2/2 أساسي",
  "match": "90%",
  "conf": "عالية",
  "complete": "90%",
  "quote": "«العميل لما يقول غالي، بوريله الفرق في الخامة قدامه…»",
  "checks": [
   {
    "req": "خبرة مبيعات سنة",
    "kind": "أساسي",
    "res": "متحقق",
    "color": "#14532D",
    "ev": "3 سنين في معرض سيراميك",
    "src": "CV"
   },
   {
    "req": "القاهرة أو الجيزة",
    "kind": "أساسي",
    "res": "متحقق",
    "color": "#14532D",
    "ev": "ساكن في فيصل",
    "src": "قاله بنفسه"
   },
   {
    "req": "خبرة ديكور",
    "kind": "تفضيلي",
    "res": "متحقق",
    "color": "#14532D",
    "ev": "بيع سيراميك وأدوات صحية",
    "src": "المقابلة الصوتية"
   },
   {
    "req": "التعامل مع الاعتراضات",
    "kind": "تفضيلي",
    "res": "قوي",
    "color": "#14532D",
    "ev": "جاوب بمثال حقيقي",
    "src": "المهمة العملية"
   },
   {
    "req": "عنده عملاء",
    "kind": "تفضيلي",
    "res": "غير متأكد",
    "color": "#92400E",
    "ev": "ماتكلمش عنها",
    "src": "—"
   }
  ]
 }
};

export default function Screen() {
  const { list, sel } = DATA;
  return (
<div dir="rtl" style={{"minHeight":"1000px","background":"#F4F5F3","fontFamily":"'IBM Plex Sans Arabic',system-ui,sans-serif","color":"#16181D"}}><header style={{"background":"#fff","borderBottom":"1px solid #E3E4E0"}}><div style={{"maxWidth":"1240px","margin":"0 auto","padding":"14px 24px","display":"flex","flexWrap":"wrap","alignItems":"center","gap":"16px"}}><Link href="/screens/v2-dashboard" style={{"fontSize":"21px","fontWeight":"700","color":"#16181D"}}>[اسم الموقع]</Link><span style={{"color":"#4A4F57"}}>مسؤول مبيعات — معرض › القايمة المختصرة</span></div></header><div style={{"maxWidth":"1240px","margin":"0 auto","padding":"22px 24px","display":"flex","flexWrap":"wrap","gap":"18px","alignItems":"flex-start"}}><main style={{"flex":"1 1 320px","maxWidth":"380px","display":"flex","flexDirection":"column","gap":"10px"}}><div style={{"fontSize":"14px","color":"#4A4F57"}}>5 من 20 — مترتبين بالدليل</div>{(list ?? []).map((c: any, _i: number) => (<Fragment key={_i}><button type="button" style={css(`${c.style ?? ''}`)}><span style={{"flex":"1","textAlign":"right"}}><strong>{c.name}</strong><br /><span style={{"fontSize":"13px","color":"#4A4F57"}}>{c.line}</span></span><span style={css(`font-size:12px;font-weight:600;padding:4px 8px;border-radius:6px;background:${c.mbg ?? ''};color:${c.mfg ?? ''}`)}>{c.mustTxt}</span></button></Fragment>))}</main><section style={{"flex":"999 1 560px","minWidth":"0","background":"#fff","border":"1px solid #E3E4E0","borderRadius":"18px","padding":"22px","display":"flex","flexDirection":"column","gap":"16px"}}><div style={{"display":"flex","justifyContent":"space-between","alignItems":"center","flexWrap":"wrap","gap":"10px"}}><div><h1 style={{"margin":"0","fontSize":"22px"}}>{sel.name}</h1><div style={{"fontSize":"14px","color":"#4A4F57"}}>{sel.line}</div></div><div style={{"display":"flex","flexDirection":"column","gap":"4px","minWidth":"180px"}}><div style={{"display":"flex","gap":"6px","flexWrap":"wrap","fontSize":"12px","fontWeight":"600","marginBottom":"4px"}}><span style={{"padding":"3px 8px","borderRadius":"6px","background":"#E6F4EA","color":"#14532D"}}>تطابق {sel.match}</span><span style={{"padding":"3px 8px","borderRadius":"6px","background":"#F1F2EF"}}>ثقة الدليل: {sel.conf}</span></div><span style={{"fontSize":"12px","color":"#4A4F57"}}>اكتمال البيانات {sel.complete} (الحد الأدنى 60%)</span><div style={{"height":"6px","borderRadius":"3px","background":"#E3E4E0"}}><div style={css(`height:6px;border-radius:3px;background:#0F766E;width:${sel.complete ?? ''}`)}></div></div></div></div><div style={{"display":"flex","flexDirection":"column","gap":"0","border":"1px solid #E3E4E0","borderRadius":"12px","overflow":"hidden"}}><div style={{"display":"grid","gridTemplateColumns":"2fr 1fr 2fr","gap":"10px","padding":"10px 14px","background":"#F7F7F5","fontSize":"13px","fontWeight":"600","color":"#4A4F57"}}><span>الشرط</span><span>النتيجة</span><span>الدليل ومصدره</span></div>{(sel.checks ?? []).map((k: any, _i: number) => (<Fragment key={_i}><div style={{"display":"grid","gridTemplateColumns":"2fr 1fr 2fr","gap":"10px","padding":"12px 14px","borderTop":"1px solid #EDEEEB","fontSize":"14px","alignItems":"center"}}><span>{k.req} <span style={{"fontSize":"11px","color":"#6B7078"}}>{k.kind}</span></span><span style={css(`font-weight:600;color:${k.color ?? ''}`)}>{k.res}</span><span style={{"color":"#33373D"}}>{k.ev} <span style={{"fontSize":"12px","padding":"2px 6px","borderRadius":"4px","background":"#F1F2EF","color":"#4A4F57"}}>{k.src}</span></span></div></Fragment>))}</div><div style={{"fontSize":"13px","color":"#4A4F57","background":"#FFF6E8","borderRadius":"10px","padding":"10px 12px"}}>«غير متأكد» مش معناها إنه ضعيف — معناها إن المعلومة مش موجودة. اسأله في المقابلة.</div><div style={{"display":"flex","gap":"12px","alignItems":"center","padding":"12px","border":"1px solid #E3E4E0","borderRadius":"12px"}}><button type="button" aria-label="اسمع إجابته" style={{"width":"40px","height":"40px","flex":"none","borderRadius":"50%","border":"0","background":"#0F766E","display":"flex","alignItems":"center","justifyContent":"center"}}><svg width="16" height="16" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M7 5l12 7-12 7z"></path></svg></button><div style={{"flex":"1","fontSize":"14px"}}><div style={{"fontSize":"12px","color":"#4A4F57"}}>من المقابلة الصوتية — سؤال الاعتراضات</div>{sel.quote}</div></div><div style={{"borderTop":"1px solid #EDEEEB","paddingTop":"14px","display":"flex","flexDirection":"column","gap":"10px"}}><strong>حدد مقابلة</strong><div style={{"display":"flex","flexWrap":"wrap","gap":"8px","fontSize":"14px"}}><button type="button" style={{"font":"inherit","fontSize":"14px","padding":"9px 14px","borderRadius":"10px","border":"2px solid #0F766E","background":"#ECF6F4"}}>الأحد 11 ص</button><button type="button" style={{"font":"inherit","fontSize":"14px","padding":"9px 14px","borderRadius":"10px","border":"1px solid #D3D5D0","background":"#fff"}}>الأحد 1 م</button><button type="button" style={{"font":"inherit","fontSize":"14px","padding":"9px 14px","borderRadius":"10px","border":"1px solid #D3D5D0","background":"#fff"}}>الاتنين 12 م</button></div><div style={{"fontSize":"13px","color":"#4A4F57","lineHeight":"1.7"}}>المرشح يختار ميعاد ويأكد على تليجرام · تذكير قبلها بيوم وبساعتين · لو ماأكدش، نقترح عليك المرشح اللي بعده.</div><div style={{"display":"flex","flexWrap":"wrap","gap":"10px"}}><button type="button" style={{"font":"inherit","fontWeight":"600","padding":"11px 18px","border":"0","borderRadius":"10px","background":"#0F766E","color":"#fff"}}>ابعت الدعوة</button><button type="button" style={{"font":"inherit","padding":"11px 18px","border":"1px solid #D3D5D0","borderRadius":"10px","background":"#fff"}}>احفظ لوظيفة تانية</button><button type="button" style={{"font":"inherit","padding":"11px 18px","border":"1px solid #F0C2BD","borderRadius":"10px","background":"#fff","color":"#B42318"}}>مش مناسب — ابعت رد</button></div></div></section></div></div>
  );
}
