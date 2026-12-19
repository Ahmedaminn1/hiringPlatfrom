/* eslint-disable */
// Generated from docs/product/source/1-Core/screens/MyApplications.html. Sample data is from the design.
import { Fragment } from 'react';
import Link from 'next/link';
import { css } from '../css';

export const metadata = { title: "طلباتي ودعواتي" };

const DATA: Record<string, any> = {
 "invites": [
  {
   "title": "أخصائي علاقات عامة",
   "co": "[شركة]",
   "why": "بروفايلك مطابق 88%"
  },
  {
   "title": "منسق فعاليات",
   "co": "[شركة]",
   "why": "قدّمت على وظيفة شبهها قبل كده"
  }
 ],
 "apps": [
  {
   "title": "مسؤول علاقات عامة",
   "co": "[شركة]",
   "ago": "من 4 أيام",
   "status": "مقابلة",
   "badge": "padding:5px 12px;border-radius:20px;font-size:13px;font-weight:600;background:#E6F4EA;color:#14532D",
   "steps": [
    {
     "name": "اتبعت",
     "bar": "height:6px;border-radius:3px;background:#0F766E",
     "txt": "color:#16181D;font-weight:600"
    },
    {
     "name": "اتشاف",
     "bar": "height:6px;border-radius:3px;background:#0F766E",
     "txt": "color:#16181D;font-weight:600"
    },
    {
     "name": "مقابلة",
     "bar": "height:6px;border-radius:3px;background:#0F766E",
     "txt": "color:#16181D;font-weight:600"
    },
    {
     "name": "عرض",
     "bar": "height:6px;border-radius:3px;background:#E3E4E0",
     "txt": "color:#6B7078"
    }
   ],
   "note": "المقابلة يوم [التاريخ] الساعة [الوقت] — في المكتب، مدينة نصر."
  },
  {
   "title": "أخصائي إعلام",
   "co": "[شركة]",
   "ago": "من أسبوع",
   "status": "اتشاف",
   "badge": "padding:5px 12px;border-radius:20px;font-size:13px;font-weight:600;background:#E7F0FB;color:#1E3A8A",
   "steps": [
    {
     "name": "اتبعت",
     "bar": "height:6px;border-radius:3px;background:#0F766E",
     "txt": "color:#16181D;font-weight:600"
    },
    {
     "name": "اتشاف",
     "bar": "height:6px;border-radius:3px;background:#0F766E",
     "txt": "color:#16181D;font-weight:600"
    },
    {
     "name": "مقابلة",
     "bar": "height:6px;border-radius:3px;background:#E3E4E0",
     "txt": "color:#6B7078"
    },
    {
     "name": "عرض",
     "bar": "height:6px;border-radius:3px;background:#E3E4E0",
     "txt": "color:#6B7078"
    }
   ],
   "note": "الشركة شافت طلبك من يومين."
  },
  {
   "title": "كاتب محتوى",
   "co": "[شركة]",
   "ago": "من يومين",
   "status": "اتبعت",
   "badge": "padding:5px 12px;border-radius:20px;font-size:13px;font-weight:600;background:#F1F2EF;color:#33373D",
   "steps": [
    {
     "name": "اتبعت",
     "bar": "height:6px;border-radius:3px;background:#0F766E",
     "txt": "color:#16181D;font-weight:600"
    },
    {
     "name": "اتشاف",
     "bar": "height:6px;border-radius:3px;background:#E3E4E0",
     "txt": "color:#6B7078"
    },
    {
     "name": "مقابلة",
     "bar": "height:6px;border-radius:3px;background:#E3E4E0",
     "txt": "color:#6B7078"
    },
    {
     "name": "عرض",
     "bar": "height:6px;border-radius:3px;background:#E3E4E0",
     "txt": "color:#6B7078"
    }
   ],
   "note": "لسه الشركة ماشافتش الطلب."
  },
  {
   "title": "منسق تسويق",
   "co": "[شركة]",
   "ago": "من 3 أسابيع",
   "status": "اتقفلت",
   "badge": "padding:5px 12px;border-radius:20px;font-size:13px;font-weight:600;background:#FBEBEB;color:#8A1C1C",
   "steps": [
    {
     "name": "اتبعت",
     "bar": "height:6px;border-radius:3px;background:#0F766E",
     "txt": "color:#16181D;font-weight:600"
    },
    {
     "name": "اتشاف",
     "bar": "height:6px;border-radius:3px;background:#0F766E",
     "txt": "color:#16181D;font-weight:600"
    },
    {
     "name": "مقابلة",
     "bar": "height:6px;border-radius:3px;background:#E3E4E0",
     "txt": "color:#6B7078"
    },
    {
     "name": "عرض",
     "bar": "height:6px;border-radius:3px;background:#E3E4E0",
     "txt": "color:#6B7078"
    }
   ],
   "note": "الشركة اختارت مرشح تاني — بروفايلك اتحفظ عندهم لوظايف جاية."
  }
 ]
};

export default function Screen() {
  const { apps, invites } = DATA;
  return (
<div dir="rtl" style={{"minHeight":"1200px","background":"#F7F7F5","fontFamily":"'IBM Plex Sans Arabic',system-ui,sans-serif","color":"#16181D"}}><header style={{"background":"#fff","borderBottom":"1px solid #E3E4E0"}}><div style={{"maxWidth":"1200px","margin":"0 auto","padding":"16px 24px","display":"flex","flexWrap":"wrap","alignItems":"center","gap":"20px"}}><Link href="/screens/home" style={{"fontSize":"22px","fontWeight":"700","color":"#16181D"}}>[اسم الموقع]</Link><nav style={{"display":"flex","flexWrap":"wrap","gap":"18px","fontSize":"15px"}}><Link href="/screens/jobs" style={{"color":"#16181D"}}>الوظائف</Link><Link href="/screens/my-applications" style={{"fontWeight":"600"}}>طلباتي</Link><Link href="/screens/profile" style={{"color":"#16181D"}}>بروفايلي</Link></nav></div></header><div style={{"maxWidth":"1000px","margin":"0 auto","padding":"28px 24px","display":"flex","flexDirection":"column","gap":"20px"}}><h1 style={{"margin":"0","fontSize":"26px"}}>طلباتي</h1><section style={{"background":"#E7F0FB","borderRadius":"16px","padding":"20px","display":"flex","flexDirection":"column","gap":"12px"}}><strong style={{"fontSize":"17px","color":"#1E3A8A"}}>شركتين دعوك تقدّم</strong>{(invites ?? []).map((i: any, _i: number) => (<Fragment key={_i}><div style={{"background":"#fff","borderRadius":"12px","padding":"14px 16px","display":"flex","flexWrap":"wrap","gap":"12px","alignItems":"center"}}><div style={{"flex":"1 1 240px"}}><div style={{"fontWeight":"600"}}>{i.title}</div><div style={{"fontSize":"14px","color":"#4A4F57"}}>{i.co} · {i.why}</div></div><Link href="/screens/job-details" style={{"padding":"9px 16px","borderRadius":"10px","background":"#0F766E","color":"#fff","fontWeight":"600","fontSize":"14px"}}>قدّم</Link><button type="button" style={{"font":"inherit","fontSize":"14px","padding":"9px 14px","border":"1px solid #D3D5D0","borderRadius":"10px","background":"#fff"}}>مش مهتم</button></div></Fragment>))}</section><div style={{"display":"flex","gap":"6px","flexWrap":"wrap","fontSize":"14px"}}><button type="button" style={{"font":"inherit","padding":"8px 16px","borderRadius":"20px","border":"0","background":"#16181D","color":"#fff"}}>الكل (6)</button><button type="button" style={{"font":"inherit","padding":"8px 16px","borderRadius":"20px","border":"1px solid #D3D5D0","background":"#fff"}}>شغّالة (4)</button><button type="button" style={{"font":"inherit","padding":"8px 16px","borderRadius":"20px","border":"1px solid #D3D5D0","background":"#fff"}}>منتهية (2)</button><button type="button" style={{"font":"inherit","padding":"8px 16px","borderRadius":"20px","border":"1px solid #D3D5D0","background":"#fff"}}>محفوظة (3)</button></div>{(apps ?? []).map((a: any, _i: number) => (<Fragment key={_i}><div style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"14px","padding":"20px","display":"flex","flexDirection":"column","gap":"14px"}}><div style={{"display":"flex","flexWrap":"wrap","gap":"12px","justifyContent":"space-between"}}><div><Link href="/screens/job-details" style={{"fontWeight":"600","fontSize":"17px","color":"#16181D"}}>{a.title}</Link><div style={{"fontSize":"14px","color":"#4A4F57"}}>{a.co} · قدّمت {a.ago}</div></div><span style={css(`${a.badge ?? ''}`)}>{a.status}</span></div><div style={{"display":"grid","gridTemplateColumns":"repeat(4,minmax(0,1fr))","gap":"6px"}}>{(a.steps ?? []).map((s: any, _i: number) => (<Fragment key={_i}><div style={{"display":"flex","flexDirection":"column","gap":"6px","fontSize":"13px"}}><div style={css(`${s.bar ?? ''}`)}></div><span style={css(`${s.txt ?? ''}`)}>{s.name}</span></div></Fragment>))}</div><div style={{"fontSize":"14px","color":"#33373D"}}>{a.note}</div></div></Fragment>))}</div></div>
  );
}
