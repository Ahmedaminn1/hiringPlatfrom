/* eslint-disable */
// Generated from docs/product/source/2-Voice-Interview/screens/AIResults.html. Sample data is from the design.
import { Fragment } from 'react';
import Link from 'next/link';
import { css } from '../css';

export const metadata = { title: "نتايج مقابلات الذكاء الاصطناعي" };

const DATA: Record<string, any> = {
 "list": [
  {
   "rank": 1,
   "name": "[مرشح 1]",
   "line": "علاقات عامة · 3 سنين · الجيزة",
   "match": "88%",
   "cov": "85%",
   "conf": "عالية",
   "style": "font:inherit;display:flex;gap:12px;align-items:center;padding:14px 16px;border-radius:14px;border:2px solid #0F766E;background:#fff;cursor:pointer;color:#16181D"
  },
  {
   "rank": 2,
   "name": "[مرشح 2]",
   "line": "تنظيم فعاليات · 6 سنين · القاهرة",
   "match": "84%",
   "cov": "70%",
   "conf": "متوسطة",
   "style": "font:inherit;display:flex;gap:12px;align-items:center;padding:14px 16px;border-radius:14px;border:1px solid #E3E4E0;background:#fff;cursor:pointer;color:#16181D"
  },
  {
   "rank": 3,
   "name": "[مرشح 3]",
   "line": "سوشيال ميديا · سنتين · القاهرة",
   "match": "80%",
   "cov": "85%",
   "conf": "عالية",
   "style": "font:inherit;display:flex;gap:12px;align-items:center;padding:14px 16px;border-radius:14px;border:1px solid #E3E4E0;background:#fff;cursor:pointer;color:#16181D"
  },
  {
   "rank": 4,
   "name": "[مرشح 4]",
   "line": "خدمة عملاء · 4 سنين · الجيزة",
   "match": "76%",
   "cov": "75%",
   "conf": "متوسطة",
   "style": "font:inherit;display:flex;gap:12px;align-items:center;padding:14px 16px;border-radius:14px;border:1px solid #E3E4E0;background:#fff;cursor:pointer;color:#16181D"
  },
  {
   "rank": 5,
   "name": "[مرشح 5]",
   "line": "إعلام · حديث التخرج · القاهرة",
   "match": "72%",
   "cov": "60%",
   "conf": "منخفضة",
   "style": "font:inherit;display:flex;gap:12px;align-items:center;padding:14px 16px;border-radius:14px;border:1px solid #E3E4E0;background:#fff;cursor:pointer;color:#16181D"
  }
 ],
 "sel": {
  "name": "[مرشح 1]",
  "line": "علاقات عامة · 3 سنين · الجيزة",
  "match": "88%",
  "cov": "85%",
  "conf": "عالية",
  "summary": "حكى عن أزمة مع صحفي اتحلت في نفس اليوم بخطوات محددة، وذكر أرقام تغطية إعلامية عملها. المهمة العملية كانت من أحسن 3.",
  "plus": "أمثلة حقيقية بنتايج وأرقام",
  "minus": "مفيش دليل على خبرة منصات أونلاين",
  "scores": [
   {
    "k": "الخبرة المناسبة",
    "v": "مستوفٍ",
    "src": "CV + المقابلة"
   },
   {
    "k": "التصرف في الأزمات",
    "v": "دليل قوي",
    "src": "المقابلة — سؤال 3"
   },
   {
    "k": "أمثلة بنتايج",
    "v": "دليل قوي",
    "src": "المقابلة"
   },
   {
    "k": "المهمة العملية",
    "v": "قوية",
    "src": "المهمة"
   }
  ],
  "clips": [
   {
    "q": "سؤال 3: موقف عميل زعلان",
    "a": "«كلمته في نفس الساعة وبعتنا بيان قبل ما الموضوع يكبر…»",
    "t": "0:42"
   },
   {
    "q": "سؤال 5: ليه الوظيفة دي",
    "a": "«شغلت PR في شركة ديكور وعارف السوق كويس…»",
    "t": "0:35"
   }
  ]
 }
};

export default function Screen() {
  const { list, sel } = DATA;
  return (
<div dir="rtl" style={{"minHeight":"1150px","background":"#F4F5F3","fontFamily":"'IBM Plex Sans Arabic',system-ui,sans-serif","color":"#16181D"}}><header style={{"background":"#fff","borderBottom":"1px solid #E3E4E0"}}><div style={{"maxWidth":"1240px","margin":"0 auto","padding":"14px 24px","display":"flex","flexWrap":"wrap","alignItems":"center","gap":"16px"}}><Link href="/screens/v2-dashboard" style={{"fontSize":"21px","fontWeight":"700","color":"#16181D"}}>[اسم الموقع]</Link><Link href="/screens/applicants" style={{"fontSize":"14px"}}>→ مسؤول علاقات عامة</Link></div></header><div style={{"maxWidth":"1240px","margin":"0 auto","padding":"22px 24px","display":"flex","flexDirection":"column","gap":"18px"}}><section style={{"background":"#0F3D3A","color":"#fff","borderRadius":"18px","padding":"22px 24px","display":"flex","flexWrap":"wrap","gap":"24px","alignItems":"center"}}><div style={{"flex":"2 1 380px","display":"flex","flexDirection":"column","gap":"6px"}}><div style={{"fontSize":"14px","color":"#F5B547","fontWeight":"600"}}>صباح الخير — ده اللي حصل امبارح بالليل</div><h1 style={{"margin":"0","fontSize":"26px","lineHeight":"1.4"}}>12 من اللي عدّوا الشروط الأساسية عملوا المقابلة (و3 اختاروا الكتابة). دول أول 5 بالدليل.</h1><div style={{"fontSize":"14px","color":"#C8DEDB"}}>وقت المكالمات الموفّر يتحسب من خط الأساس المقيس.</div></div><div style={{"display":"flex","gap":"10px","flexWrap":"wrap"}}><div style={{"background":"#14504B","borderRadius":"12px","padding":"12px 16px","textAlign":"center"}}><div style={{"fontSize":"24px","fontWeight":"700"}}>15</div><div style={{"fontSize":"12px","color":"#C8DEDB"}}>جاوبوا (صوت/كتابة)</div></div><div style={{"background":"#14504B","borderRadius":"12px","padding":"12px 16px","textAlign":"center"}}><div style={{"fontSize":"24px","fontWeight":"700"}}>11</div><div style={{"fontSize":"12px","color":"#C8DEDB"}}>عملوا المهمة</div></div><div style={{"background":"#F59E0B","color":"#16181D","borderRadius":"12px","padding":"12px 16px","textAlign":"center"}}><div style={{"fontSize":"24px","fontWeight":"700"}}>5</div><div style={{"fontSize":"12px"}}>في القايمة المختصرة</div></div></div></section><div style={{"display":"flex","flexWrap":"wrap","gap":"18px","alignItems":"flex-start"}}><main style={{"flex":"1 1 380px","maxWidth":"460px","display":"flex","flexDirection":"column","gap":"10px"}}>{(list ?? []).map((c: any, _i: number) => (<Fragment key={_i}><button type="button" style={css(`${c.style ?? ''}`)}><span style={{"width":"30px","fontWeight":"700","color":"#6B7078"}}>{c.rank}</span><span style={{"flex":"1","textAlign":"right"}}><strong style={{"fontSize":"16px"}}>{c.name}</strong><br /><span style={{"fontSize":"13px","color":"#4A4F57"}}>{c.line}</span></span><span style={{"display":"flex","flexDirection":"column","alignItems":"flex-end","gap":"2px","fontSize":"12px","color":"#4A4F57"}}><span>تطابق <strong style={{"color":"#0F766E","fontSize":"15px"}}>{c.match}</strong></span><span>اكتمال {c.cov} · ثقة {c.conf}</span></span></button></Fragment>))}<div style={{"fontSize":"12px","color":"#6B7078","padding":"4px"}}>الأسماء والدرجات للتوضيح فقط</div></main><aside style={{"flex":"999 1 520px","minWidth":"0","background":"#fff","border":"1px solid #E3E4E0","borderRadius":"18px","padding":"22px","display":"flex","flexDirection":"column","gap":"16px"}}><div style={{"display":"flex","flexWrap":"wrap","gap":"12px","alignItems":"center","justifyContent":"space-between"}}><div><h2 style={{"margin":"0","fontSize":"22px"}}>{sel.name}</h2><div style={{"fontSize":"14px","color":"#4A4F57"}}>{sel.line}</div><div style={{"display":"flex","gap":"6px","flexWrap":"wrap","marginTop":"6px","fontSize":"12px","fontWeight":"600"}}><span style={{"padding":"3px 8px","borderRadius":"6px","background":"#E6F4EA","color":"#14532D"}}>تطابق {sel.match}</span><span style={{"padding":"3px 8px","borderRadius":"6px","background":"#F1F2EF"}}>اكتمال البيانات {sel.cov}</span><span style={{"padding":"3px 8px","borderRadius":"6px","background":"#F1F2EF"}}>ثقة الدليل: {sel.conf}</span></div></div><Link href="/screens/candidate" style={{"fontSize":"14px","fontWeight":"600"}}>البروفايل الكامل ←</Link></div><div style={{"display":"grid","gridTemplateColumns":"repeat(4,minmax(0,1fr))","gap":"10px"}}>{(sel.scores ?? []).map((s: any, _i: number) => (<Fragment key={_i}><div style={{"background":"#F7F7F5","borderRadius":"12px","padding":"12px","display":"flex","flexDirection":"column","gap":"6px"}}><span style={{"fontSize":"12px","color":"#4A4F57"}}>{s.k}</span><strong style={{"fontSize":"17px"}}>{s.v}</strong><span style={{"fontSize":"11px","color":"#6B7078"}}>{s.src}</span></div></Fragment>))}</div><div style={{"background":"#F0F8F2","borderRadius":"14px","padding":"16px","display":"flex","flexDirection":"column","gap":"8px"}}><strong style={{"color":"#14532D"}}>ملخص المقابلة</strong><div style={{"fontSize":"15px","lineHeight":"1.8","color":"#1F3D2A"}}>{sel.summary}</div><div style={{"display":"flex","flexWrap":"wrap","gap":"8px","fontSize":"13px"}}><span style={{"padding":"4px 10px","borderRadius":"8px","background":"#fff","color":"#14532D"}}>+ {sel.plus}</span><span style={{"padding":"4px 10px","borderRadius":"8px","background":"#fff","color":"#8A1C1C"}}>− {sel.minus}</span></div></div><div style={{"display":"flex","flexDirection":"column","gap":"8px"}}><strong>اسمع اللحظات المهمة</strong>{(sel.clips ?? []).map((q: any, _i: number) => (<Fragment key={_i}><div style={{"display":"flex","gap":"12px","alignItems":"center","padding":"10px 12px","border":"1px solid #E3E4E0","borderRadius":"12px"}}><button type="button" aria-label="تشغيل المقطع" style={{"width":"40px","height":"40px","flex":"none","borderRadius":"50%","border":"0","background":"#0F766E","display":"flex","alignItems":"center","justifyContent":"center"}}><svg width="16" height="16" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M7 5l12 7-12 7z"></path></svg></button><div style={{"flex":"1","fontSize":"14px"}}><div style={{"color":"#4A4F57","fontSize":"12px"}}>{q.q}</div><div>{q.a}</div></div><span style={{"fontSize":"12px","color":"#6B7078"}}>{q.t}</span></div></Fragment>))}</div><div style={{"display":"flex","flexWrap":"wrap","gap":"10px","alignItems":"center","paddingTop":"4px"}}><button type="button" style={{"font":"inherit","fontWeight":"600","padding":"11px 18px","border":"0","borderRadius":"10px","background":"#0F766E","color":"#fff"}}>حدد مقابلة</button><button type="button" style={{"font":"inherit","padding":"11px 18px","border":"1px solid #D3D5D0","borderRadius":"10px","background":"#fff"}}>احفظ في بنك المواهب</button><button type="button" style={{"font":"inherit","padding":"11px 18px","border":"1px solid #F0C2BD","borderRadius":"10px","background":"#fff","color":"#B42318"}}>مش مناسب (هيوصله رد مهذب)</button><span style={{"fontSize":"12px","color":"#6B7078","flexBasis":"100%"}}>الذكاء الاصطناعي بيرتّب ويلخص بس — القرار ليك.</span></div></aside></div></div></div>
  );
}
