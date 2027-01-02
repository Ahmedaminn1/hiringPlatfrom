import { call } from './candidate';
import { msg } from './i18n/lang';

export interface Member {
  id: string;
  full_name: string;
  department: string;
  email: string;
  role: 'admin' | 'senior_admin';
  status: 'active' | 'disabled';
  permissions: string[];
  has_password: boolean;
  created_at: string;
}

/** The sections of the dashboard and what can be ticked in each. A key is what the API stores. */
export const SECTIONS: { name: string; hint: string; boxes: { key: string; label: string }[] }[] = [
  {
    name: msg('الشركات والوظايف'),
    hint: msg('قايمة الشركات وإعلاناتها وطلبات الانضمام'),
    boxes: [
      { key: 'companies.view', label: msg('يشوف') },
      { key: 'companies.manage', label: msg('يضيف ويخفي') },
    ],
  },
  {
    name: msg('المتقدمين'),
    hint: msg('بيانات كل متقدم والوظايف اللي قدم عليها'),
    boxes: [
      { key: 'applicants.view', label: msg('يشوف') },
      { key: 'applicants.manage', label: msg('يخفي من القايمة') },
    ],
  },
  {
    name: msg('السير الذاتية'),
    hint: msg('الـ CVs اللي اتسابت على الموقع ومتابعتها'),
    boxes: [
      { key: 'cvs.view', label: msg('يشوف') },
      { key: 'cvs.manage', label: msg('يتابع ويغير المرحلة') },
      { key: 'cvs.delete', label: msg('يمسح نهائي') },
    ],
  },
  {
    name: msg('البلاغات ومراجعة الوظايف'),
    hint: msg('بلاغات الوظايف والإعلانات المستنية مراجعة'),
    boxes: [
      { key: 'reports.view', label: msg('يشوف') },
      { key: 'reports.manage', label: msg('يقرر') },
    ],
  },
  {
    name: msg('الاعتراضات'),
    hint: msg('اعتراضات المرشحين والرد عليها'),
    boxes: [
      { key: 'appeals.view', label: msg('يشوف') },
      { key: 'appeals.manage', label: msg('يرد') },
    ],
  },
  {
    name: msg('التوثيق والاشتراكات'),
    hint: msg('مستندات الشركات والمدفوعات'),
    boxes: [
      { key: 'verification.view', label: msg('يشوف') },
      { key: 'verification.manage', label: msg('يوثق ويسجل دفع') },
    ],
  },
  {
    name: msg('الباقات'),
    hint: msg('أسعار الباقات وحدودها'),
    boxes: [
      { key: 'packages.view', label: msg('يشوف') },
      { key: 'packages.manage', label: msg('يعدل') },
    ],
  },
  {
    name: msg('دفعات التدريب'),
    hint: msg('برامج التدريب المدفوع'),
    boxes: [
      { key: 'internships.view', label: msg('يشوف') },
      { key: 'internships.manage', label: msg('يضيف') },
    ],
  },
  { name: msg('طلبات مسح البيانات'), hint: msg('التنفيذ نفسه بيفضل ليك إنت'), boxes: [{ key: 'deletions.view', label: msg('يشوف') }] },
  { name: msg('رسايل الواتساب'), hint: msg('أرقام أكواد الدخول'), boxes: [{ key: 'whatsapp.view', label: msg('يشوف') }] },
  { name: msg('سجل العمليات'), hint: msg('مين عمل إيه وإمتى'), boxes: [{ key: 'audit.view', label: msg('يشوف') }] },
  { name: msg('المهام المجدولة'), hint: msg('المهام اللي بتشتغل لوحدها'), boxes: [{ key: 'runs.view', label: msg('يشوف') }] },
];

const GROUPS: [string, string[]][] = [
  [msg('الشغل اليومي'), ['reports', 'appeals', 'deletions']],
  [msg('الشركات'), ['companies', 'applicants', 'cvs', 'verification', 'packages', 'internships']],
  [msg('المنصة'), ['whatsapp', 'audit', 'runs']],
];
export const GROUPED = GROUPS.map(([title, ids]) => ({
  title,
  sections: ids.map((id) => SECTIONS.find((s) => s.boxes[0]?.key === `${id}.view`)!),
}));

/** Doing something in a section needs seeing it, so ticking one ticks the other. */
export function withViews(keys: string[]): string[] {
  const all = new Set(keys);
  for (const k of keys) all.add(`${k.split('.')[0]}.view`);
  return [...all];
}

export const getAdminTeam = (token: string) => call<Member[]>('/v1/admin/team', { token });
export const addAdminMember = (body: { full_name: string; email: string; department: string; permissions: string[] }, token: string) =>
  call<{ id: string; setup_link: string; emailed: boolean }>('/v1/admin/team', { method: 'POST', token, body });
export const updateAdminMember = (
  id: string,
  body: { full_name: string; department: string; permissions: string[]; active: boolean },
  token: string,
) => call<unknown>(`/v1/admin/team/${encodeURIComponent(id)}`, { method: 'PUT', token, body });
export const newAdminLink = (id: string, token: string) =>
  call<{ setup_link: string; emailed: boolean }>(`/v1/admin/team/${encodeURIComponent(id)}/setup-link`, { method: 'POST', token });
