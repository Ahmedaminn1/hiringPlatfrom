/* eslint-disable */
// Generated from docs/product/source/4-Internships/screens/INTracker.html. Sample data is from the design.
import { Fragment } from 'react';
import Link from 'next/link';
import { css } from '../css';

export const metadata = { title: "متابعة المتدربين" };

const DATA: Record<string, any> = {
 "interns": [
  {
   "ini": "ي",
   "name": "[متدرب 1]",
   "sub": "ماشي كويس",
   "dates": "[البداية] – [النهاية]",
   "style": "font:inherit;display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:10px 14px;border-radius:12px;border:2px solid #0F766E;background:#ECF6F4;cursor:pointer;color:#16181D"
  },
  {
   "ini": "ك",
   "name": "[متدرب 2]",
   "sub": "مكافأة شهر 1 لسه ماتأكدتش",
   "dates": "[البداية] – [النهاية]",
   "style": "font:inherit;display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:10px 14px;border-radius:12px;border:1px solid #E3E4E0;background:#fff;cursor:pointer;color:#16181D"
  }
 ],
 "cur": {
  "ini": "ي",
  "name": "[متدرب 1]",
  "sub": "ماشي كويس",
  "dates": "[البداية] – [النهاية]"
 },
 "tabs": [
  {
   "name": "الخطة والتسليمات",
   "style": "font:inherit;font-size:14px;padding:8px 14px;border-radius:20px;border:0;background:#16181D;color:#fff;cursor:pointer"
  },
  {
   "name": "تقييمات المدرب",
   "style": "font:inherit;font-size:14px;padding:8px 14px;border-radius:20px;border:1px solid #D3D5D0;background:#fff;cursor:pointer"
  },
  {
   "name": "المكافآت",
   "style": "font:inherit;font-size:14px;padding:8px 14px;border-radius:20px;border:1px solid #D3D5D0;background:#fff;cursor:pointer"
  },
  {
   "name": "النهاية",
   "style": "font:inherit;font-size:14px;padding:8px 14px;border-radius:20px;border:1px solid #D3D5D0;background:#fff;cursor:pointer"
  }
 ],
 "isPlan": true,
 "isReviews": false,
 "isStipend": false,
 "isEnd": false,
 "plan": [
  {
   "w": "أسبوع 1–2",
   "t": "الجمهور والمنافسين",
   "del": "Persona + تحليل 3 منافسين",
   "s": "اتقبل",
   "badge": "padding:3px 10px;border-radius:20px;font-size:12px;font-weight:600;text-align:center;background:#E6F4EA;color:#14532D"
  },
  {
   "w": "أسبوع 3–4",
   "t": "Content Calendar",
   "del": "خطة محتوى شهر + 5 نماذج",
   "s": "محتاج مراجعة",
   "badge": "padding:3px 10px;border-radius:20px;font-size:12px;font-weight:600;text-align:center;background:#E7F0FB;color:#1E3A8A"
  },
  {
   "w": "أسبوع 5–8",
   "t": "حملة ومشروع نهائي",
   "del": "حملة متعددة الصيغ + بورتفوليو",
   "s": "لسه",
   "badge": "padding:3px 10px;border-radius:20px;font-size:12px;font-weight:600;text-align:center;background:#F1F2EF;color:#4A4F57"
  }
 ],
 "reviews": [
  {
   "w": "2",
   "v": "ماشي كويس",
   "badge": "padding:3px 10px;border-radius:20px;font-size:12px;font-weight:600;text-align:center;background:#E6F4EA;color:#14532D",
   "note": "بحث الجمهور كان دقيق، محتاج يختصر في العرض."
  },
  {
   "w": "4",
   "v": "مطلوب النهارده",
   "badge": "padding:3px 10px;border-radius:20px;font-size:12px;font-weight:600;text-align:center;background:#FFF1DB;color:#7A4A06",
   "note": "—"
  },
  {
   "w": "6",
   "v": "لسه",
   "badge": "padding:3px 10px;border-radius:20px;font-size:12px;font-weight:600;text-align:center;background:#F1F2EF;color:#4A4F57",
   "note": "—"
  },
  {
   "w": "8",
   "v": "لسه",
   "badge": "padding:3px 10px;border-radius:20px;font-size:12px;font-weight:600;text-align:center;background:#F1F2EF;color:#4A4F57",
   "note": "—"
  }
 ],
 "stipends": [
  {
   "p": "الشهر 1",
   "amount": "[س] جنيه",
   "due": "[التاريخ]",
   "st": "المتدرب أكد الوصول",
   "badge": "padding:3px 10px;border-radius:20px;font-size:12px;font-weight:600;text-align:center;background:#E6F4EA;color:#14532D",
   "btn": "—",
   "btnStyle": "font:inherit;font-size:13px;padding:7px 12px;border:0;background:none;color:#6B7078"
  },
  {
   "p": "الشهر 2 (بالنسبة)",
   "amount": "[س] جنيه",
   "due": "[التاريخ]",
   "st": "لسه ماجاش ميعادها",
   "badge": "padding:3px 10px;border-radius:20px;font-size:12px;font-weight:600;text-align:center;background:#F1F2EF;color:#4A4F57",
   "btn": "علّم «اتدفع»",
   "btnStyle": "font:inherit;font-size:13px;padding:7px 12px;border:0;border-radius:8px;background:#0F766E;color:#fff"
  }
 ],
 "ends": [
  {
   "n": "عرض شغل",
   "style": "font:inherit;font-size:14px;padding:8px 14px;border-radius:20px;border:1px solid #D3D5D0;background:#fff;cursor:pointer"
  },
  {
   "n": "توصية",
   "style": "font:inherit;font-size:14px;padding:8px 14px;border-radius:20px;border:0;background:#16181D;color:#fff;cursor:pointer"
  },
  {
   "n": "خلص من غير عرض",
   "style": "font:inherit;font-size:14px;padding:8px 14px;border-radius:20px;border:1px solid #D3D5D0;background:#fff;cursor:pointer"
  },
  {
   "n": "إنهاء مبكر",
   "style": "font:inherit;font-size:14px;padding:8px 14px;border-radius:20px;border:1px solid #D3D5D0;background:#fff;cursor:pointer"
  }
 ]
};

export default function Screen() {
  const { cur, ends, interns, isEnd, isPlan, isReviews, isStipend, plan, reviews, stipends, tabs } = DATA;
  return (
<div dir="rtl" style={{"minHeight":"1200px","background":"#F4F5F3","fontFamily":"'IBM Plex Sans Arabic',system-ui,sans-serif","color":"#16181D"}}><div style={{"display":"flex","flexWrap":"wrap","minHeight":"1200px"}}><nav style={{"flex":"1 1 220px","maxWidth":"240px","background":"#0F3D3A","color":"#fff","padding":"24px 16px","display":"flex","flexDirection":"column","gap":"6px"}} aria-label="قائمة صاحب العمل"><Link href="/screens" style={{"fontSize":"21px","fontWeight":"700","color":"#fff","padding":"0 10px 18px"}}>[اسم الموقع]</Link><Link href="/screens/v2-dashboard" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>الرئيسية</Link><Link href="/screens/v2-post-job" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>نشر وظيفة</Link><Link href="/screens/v2-shortlist" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>القايمة المختصرة</Link><Link href="/screens/h90-employees" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>الموظفين الجداد <span style={{"fontSize":"11px","padding":"1px 6px","borderRadius":"6px","background":"#F59E0B","color":"#16181D","marginRight":"4px"}}>جديد</span></Link><Link href="/screens/in-tracker" style={{"padding":"11px 12px","borderRadius":"10px","background":"#1B5A55","color":"#fff","fontWeight":"600"}}>التدريب المدفوع</Link><Link href="/screens/talent-pool" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>بنك المواهب</Link><Link href="/screens/settings" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>الإعدادات</Link></nav><main style={{"flex":"999 1 560px","minWidth":"0","padding":"28px","display":"flex","flexDirection":"column","gap":"16px"}}><div style={{"display":"flex","justifyContent":"space-between","alignItems":"flex-end","flexWrap":"wrap","gap":"12px"}}><div><div style={{"fontSize":"13px","fontWeight":"700","color":"#0F766E"}}>دفعة صناع المحتوى بالـ AI · أسبوع 4 من 8</div><h1 style={{"margin":"4px 0 0","fontSize":"26px"}}>التدريب المدفوع</h1></div><Link href="/screens/in-setup" style={{"fontSize":"14px","padding":"10px 16px","border":"1px solid #D3D5D0","borderRadius":"10px","background":"#fff","color":"#16181D"}}>+ تدريب جديد</Link></div><div style={{"display":"flex","gap":"8px","flexWrap":"wrap"}}>{(interns ?? []).map((n: any, _i: number) => (<Fragment key={_i}><button type="button" style={css(`${n.style ?? ''}`)}><strong>{n.name}</strong><span style={{"fontSize":"12px"}}>{n.sub}</span></button></Fragment>))}</div><section style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","padding":"18px 20px","display":"flex","flexWrap":"wrap","gap":"20px","alignItems":"center","justifyContent":"space-between"}}><div style={{"display":"flex","gap":"12px","alignItems":"center"}}><span style={{"width":"44px","height":"44px","borderRadius":"50%","background":"#ECF6F4","color":"#0F766E","display":"flex","alignItems":"center","justifyContent":"center","fontWeight":"700"}}>{cur.ini}</span><div><strong style={{"fontSize":"18px"}}>{cur.name}</strong><div style={{"fontSize":"13px","color":"#4A4F57"}}>المدرب: [مدير المحتوى] · {cur.dates}</div></div></div><div style={{"flex":"0 1 320px","display":"flex","flexDirection":"column","gap":"6px"}}><span style={{"fontSize":"13px","color":"#4A4F57"}}>أسبوع 4 من 8</span><div style={{"height":"8px","borderRadius":"4px","background":"#EDEEEB"}}><div style={{"height":"8px","borderRadius":"4px","background":"#0F766E","width":"50%"}}></div></div></div></section><div style={{"display":"flex","gap":"6px","flexWrap":"wrap"}}>{(tabs ?? []).map((t: any, _i: number) => (<Fragment key={_i}><button type="button" style={css(`${t.style ?? ''}`)}>{t.name}</button></Fragment>))}</div>{(isPlan) ? (<><section style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","overflow":"hidden"}}>{(plan ?? []).map((p: any, _i: number) => (<Fragment key={_i}><div style={{"display":"grid","gridTemplateColumns":"110px 1.2fr 1.6fr 130px","gap":"12px","alignItems":"center","padding":"14px 18px","borderTop":"1px solid #EDEEEB","fontSize":"14px"}}><span style={{"fontWeight":"600","color":"#0F766E"}}>{p.w}</span><strong>{p.t}</strong><span style={{"color":"#4A4F57"}}>{p.del}</span><span style={css(`${p.badge ?? ''}`)}>{p.s}</span></div></Fragment>))}<div style={{"padding":"14px 18px","background":"#F7F7F5","fontSize":"14px","display":"flex","justifyContent":"space-between","alignItems":"center","flexWrap":"wrap","gap":"10px"}}><span>تسليم جديد: <strong>Content Calendar — شهر</strong> · تدريبي</span><span style={{"display":"flex","gap":"8px"}}><button type="button" style={{"font":"inherit","fontSize":"13px","padding":"7px 12px","border":"0","borderRadius":"8px","background":"#0F766E","color":"#fff"}}>اقبل + ملاحظة</button><button type="button" style={{"font":"inherit","fontSize":"13px","padding":"7px 12px","border":"1px solid #D3D5D0","borderRadius":"8px","background":"#fff"}}>محتاج تعديل</button></span></div><label style={{"display":"flex","gap":"8px","alignItems":"center","padding":"12px 18px","fontSize":"13px","borderTop":"1px solid #EDEEEB"}}><input type="checkbox" /> نسمح إنه يظهر في بورتفوليو المتدرب</label></section></>) : null}{(isReviews) ? (<><section style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","padding":"18px","display":"grid","gridTemplateColumns":"repeat(auto-fit,minmax(200px,1fr))","gap":"12px"}}>{(reviews ?? []).map((r: any, _i: number) => (<Fragment key={_i}><div style={{"border":"1px solid #EDEEEB","borderRadius":"12px","padding":"12px","display":"flex","flexDirection":"column","gap":"6px"}}><div style={{"display":"flex","justifyContent":"space-between"}}><strong>أسبوع {r.w}</strong><span style={css(`${r.badge ?? ''}`)}>{r.v}</span></div><span style={{"fontSize":"13px","color":"#4A4F57","lineHeight":"1.7"}}>{r.note}</span></div></Fragment>))}</section></>) : null}{(isStipend) ? (<><section style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","overflow":"hidden"}}>{(stipends ?? []).map((s: any, _i: number) => (<Fragment key={_i}><div style={{"display":"grid","gridTemplateColumns":"1fr 1fr 1.4fr 160px","gap":"12px","alignItems":"center","padding":"14px 18px","borderTop":"1px solid #EDEEEB","fontSize":"14px"}}><strong>{s.p}</strong><span>{s.amount} · {s.due}</span><span style={css(`${s.badge ?? ''}`)}>{s.st}</span><button type="button" style={css(`${s.btnStyle ?? ''}`)}>{s.btn}</button></div></Fragment>))}<div style={{"padding":"12px 18px","fontSize":"13px","color":"#4A4F57","background":"#F7F7F5"}}>الشركة بتدفع مباشرة. «اتدفع» من عندكم + إثبات اختياري، و«وصل» بيأكده المتدرب. لو المتدرب بلّغ إنها ماوصلتش، المنصة بتراجع معاكم الأول، والإيقاف بيحصل بس بقرار مكتوب بسببه.</div></section></>) : null}{(isEnd) ? (<><section style={{"background":"#fff","border":"2px solid #0F766E","borderRadius":"16px","padding":"20px","display":"flex","flexDirection":"column","gap":"12px"}}><h2 style={{"margin":"0","fontSize":"18px"}}>نهاية التدريب (بعد أسبوع 8)</h2><div style={{"display":"flex","gap":"8px","flexWrap":"wrap"}}>{(ends ?? []).map((e: any, _i: number) => (<Fragment key={_i}><button type="button" style={css(`${e.style ?? ''}`)}>{e.n}</button></Fragment>))}</div><label style={{"display":"flex","flexDirection":"column","gap":"6px","fontSize":"14px","fontWeight":"600"}}>التوصية (بتظهر في ملف المتدرب كدليل متحقق منه)<textarea rows={3} style={{"font":"inherit","fontWeight":"400","padding":"10px","border":"1px solid #D3D5D0","borderRadius":"10px"}} placeholder="عمل إيه كويس بالتحديد؟ إيه أقوى تسليم ليه؟ (30 حرف على الأقل)"></textarea></label><div style={{"fontSize":"13px","color":"#4A4F57"}}>«عرض شغل» بيكمّل من خلال وظيفة وخطاب عرض عادي. عدم التعيين مش علامة سلبية لوحده.</div><button type="button" style={{"font":"inherit","fontWeight":"700","padding":"12px 20px","border":"0","borderRadius":"10px","background":"#0F766E","color":"#fff","alignSelf":"flex-start"}}>سجّل النهاية</button></section></>) : null}<section style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","padding":"16px 20px","display":"flex","justifyContent":"space-between","alignItems":"center","flexWrap":"wrap","gap":"10px","fontSize":"14px"}}><span><strong>رأي المتدربين في تدريبكم:</strong> بيظهر ملخص بس لما يبقى فيه 3 ردود أو أكتر.</span><span style={{"color":"#4A4F57"}}>1 من 3</span></section><div style={{"fontSize":"12px","color":"#6B7078"}}>المدرب بيشوف المتدربين بتوعه بس. الأسماء والأرقام للتوضيح.</div></main></div></div>
  );
}
