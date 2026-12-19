/* eslint-disable */
// Generated from docs/product/source/1-Core/screens/V2Dashboard.html. Sample data is from the design.
import { Fragment } from 'react';
import Link from 'next/link';

export const metadata = { title: "النسخة 2 — لوحة التحكم" };

const DATA: Record<string, any> = {
 "jobs": [
  {
   "title": "مسؤول مبيعات — معرض",
   "meta": "من المرشحين الجاهزين: 4 أكدوا اهتمامهم",
   "funnel": [
    {
     "k": "قدّموا",
     "n": 46
    },
    {
     "k": "مقابلة صوتية",
     "n": 20
    },
    {
     "k": "مهمة",
     "n": 11
    },
    {
     "k": "قايمة مختصرة",
     "n": 5
    },
    {
     "k": "مقابلة",
     "n": 0
    }
   ]
  },
  {
   "title": "سكرتير تنفيذي",
   "meta": "منشورة من 6 أيام",
   "funnel": [
    {
     "k": "قدّموا",
     "n": 31
    },
    {
     "k": "مقابلة صوتية",
     "n": 18
    },
    {
     "k": "مهمة",
     "n": 9
    },
    {
     "k": "قايمة مختصرة",
     "n": 4
    },
    {
     "k": "مقابلة",
     "n": 2
    }
   ]
  }
 ]
};

export default function Screen() {
  const { jobs } = DATA;
  return (
<div dir="rtl" style={{"minHeight":"1150px","background":"#F4F5F3","fontFamily":"'IBM Plex Sans Arabic',system-ui,sans-serif","color":"#16181D"}}><div style={{"display":"flex","flexWrap":"wrap","minHeight":"1150px"}}><nav style={{"flex":"1 1 220px","maxWidth":"240px","background":"#0F3D3A","color":"#fff","padding":"24px 16px","display":"flex","flexDirection":"column","gap":"6px"}} aria-label="قائمة صاحب العمل"><Link href="#" style={{"fontSize":"21px","fontWeight":"700","color":"#fff","padding":"0 10px 18px"}}>[اسم الموقع]</Link><Link href="/screens/v2-dashboard" style={{"padding":"11px 12px","borderRadius":"10px","background":"#1C5A55","color":"#fff","fontWeight":"600"}}>الرئيسية</Link><Link href="/screens/v2-post-job" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>نشر وظيفة</Link><Link href="/screens/v2-shortlist" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>القايمة المختصرة</Link><Link href="/screens/h90-employees" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>الموظفين الجداد</Link><Link href="/screens/in-tracker" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>التدريب المدفوع</Link><Link href="/screens/talent-pool" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>بنك المواهب</Link><Link href="/screens/v2-checkin" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>تقييم 3 شهور</Link><Link href="/screens/settings" style={{"padding":"11px 12px","borderRadius":"10px","color":"#C8DEDB"}}>الإعدادات</Link></nav><main style={{"flex":"999 1 560px","minWidth":"0","padding":"28px","display":"flex","flexDirection":"column","gap":"18px"}}><div style={{"display":"flex","justifyContent":"space-between","alignItems":"center","flexWrap":"wrap","gap":"12px"}}><div><h1 style={{"margin":"0","fontSize":"26px"}}>صباح الخير يا [الاسم]</h1><div style={{"color":"#4A4F57"}}>عندك 3 حاجات محتاجة قرارك النهارده <span style={{"fontSize":"11px","fontWeight":"700","padding":"2px 8px","borderRadius":"6px","background":"#FFF1DB","color":"#7A4A06","verticalAlign":"middle","marginRight":"8px"}}>بيانات توضيحية</span></div></div><Link href="/screens/v2-post-job" style={{"padding":"12px 22px","borderRadius":"12px","background":"#0F766E","color":"#fff","fontWeight":"600"}}>+ وظيفة جديدة</Link></div><div style={{"display":"grid","gridTemplateColumns":"repeat(auto-fit,minmax(200px,1fr))","gap":"14px"}}><div style={{"background":"#0F3D3A","color":"#fff","borderRadius":"16px","padding":"18px","display":"flex","flexDirection":"column","gap":"4px"}}><div style={{"fontSize":"13px","color":"#F5B547","fontWeight":"700"}}>الوقت لحد قايمة مؤهلين</div><div style={{"fontSize":"32px","fontWeight":"700"}}>[س] يوم</div><div style={{"fontSize":"13px","color":"#C8DEDB"}}>قبل المنصة: [س] يوم</div></div><div style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","padding":"18px","display":"flex","flexDirection":"column","gap":"4px"}}><div style={{"fontSize":"13px","color":"#4A4F57"}}>ساعات HR اللي اتوفرت الشهر ده</div><div style={{"fontSize":"32px","fontWeight":"700"}}>[س] ساعة</div><div style={{"fontSize":"13px","color":"#4A4F57"}}>بسبب المقابلات الصوتية</div></div><div style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","padding":"18px","display":"flex","flexDirection":"column","gap":"4px"}}><div style={{"fontSize":"13px","color":"#4A4F57"}}>حضور المقابلات</div><div style={{"fontSize":"32px","fontWeight":"700"}}>[س]%</div><div style={{"fontSize":"13px","color":"#4A4F57"}}>بعد التأكيد والتذكير</div></div><div style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","padding":"18px","display":"flex","flexDirection":"column","gap":"4px"}}><div style={{"fontSize":"13px","color":"#4A4F57"}}>نجحوا بعد 3 شهور</div><div style={{"fontSize":"32px","fontWeight":"700"}}>[س] من [س]</div><div style={{"fontSize":"13px","color":"#4A4F57"}}>من اللي اتعيّنوا من المنصة</div></div></div><div style={{"fontSize":"12px","color":"#6B7078","marginTop":"-10px"}}>[س] = يتملا من القياس الحقيقي — أول خطوة نقيس الطريقة القديمة</div><section style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","padding":"20px","display":"flex","flexDirection":"column","gap":"12px"}}><h2 style={{"margin":"0","fontSize":"19px"}}>محتاج قرارك</h2><Link href="/screens/v2-shortlist" style={{"display":"flex","gap":"14px","alignItems":"center","padding":"14px","borderRadius":"12px","background":"#E6F4EA","color":"#14532D"}}><strong style={{"fontSize":"22px","width":"36px","textAlign":"center"}}>5</strong><span style={{"flex":"1"}}><strong>قايمة مختصرة جاهزة — مسؤول مبيعات</strong><br /><span style={{"fontSize":"14px"}}>20 عملوا المقابلة الصوتية امبارح، دول أحسن 5 بالدليل</span></span><span>←</span></Link><a href="#" style={{"display":"flex","gap":"14px","alignItems":"center","padding":"14px","borderRadius":"12px","background":"#FFF6E8","color":"#5B3A0A"}}><strong style={{"fontSize":"22px","width":"36px","textAlign":"center"}}>2</strong><span style={{"flex":"1"}}><strong>مقابلات بكرة لسه ماتأكدتش</strong><br /><span style={{"fontSize":"14px"}}>اتبعتلهم تذكير على تليجرام — لو مارّدوش لحد 6 المسا نقترح بديل</span></span><span>←</span></a><Link href="/screens/v2-checkin" style={{"display":"flex","gap":"14px","alignItems":"center","padding":"14px","borderRadius":"12px","background":"#E7F0FB","color":"#1E3A8A"}}><strong style={{"fontSize":"22px","width":"36px","textAlign":"center"}}>1</strong><span style={{"flex":"1"}}><strong>تقييم 3 شهور: [موظف] — سكرتير تنفيذي</strong><br /><span style={{"fontSize":"14px"}}>دقيقة واحدة — بتحسّن ترشيحاتك الجاية</span></span><span>←</span></Link></section><section style={{"background":"#fff","border":"1px solid #E3E4E0","borderRadius":"16px","padding":"20px","display":"flex","flexDirection":"column","gap":"12px"}}><h2 style={{"margin":"0","fontSize":"19px"}}>وظايفك</h2>{(jobs ?? []).map((j: any, _i: number) => (<Fragment key={_i}><div style={{"border":"1px solid #E3E4E0","borderRadius":"12px","padding":"14px","display":"flex","flexDirection":"column","gap":"10px"}}><div style={{"display":"flex","justifyContent":"space-between","flexWrap":"wrap","gap":"8px"}}><strong>{j.title}</strong><span style={{"fontSize":"13px","color":"#4A4F57"}}>{j.meta}</span></div><div style={{"display":"grid","gridTemplateColumns":"repeat(5,minmax(0,1fr))","gap":"6px","fontSize":"13px","textAlign":"center"}}>{(j.funnel ?? []).map((f: any, _i: number) => (<Fragment key={_i}><div style={{"background":"#F1F2EF","borderRadius":"8px","padding":"8px 4px"}}><div style={{"fontWeight":"700","fontSize":"17px"}}>{f.n}</div><div style={{"color":"#4A4F57"}}>{f.k}</div></div></Fragment>))}</div></div></Fragment>))}</section></main></div></div>
  );
}
