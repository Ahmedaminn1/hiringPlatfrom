import { call } from './candidate';

// CVs left on /cv by people with no account: the page sends them, the admin reads them.

export const sendCvLead = (form: FormData, visitorIp?: string) => call<unknown>('/v1/public/cv-leads', { method: 'POST', form, visitorIp });

export type CvLeadStatus = 'new' | 'contacted' | 'suitable' | 'interview' | 'no_show' | 'no_answer' | 'hired' | 'unsuitable' | 'custom';
export interface CvLeadUpdate {
  status?: string;
  interview_at?: string;
  stage_label?: string;
  note?: string;
  done_by?: string;
}
export interface CvLeadStep {
  at: string;
  /** The admin's name. */
  by: string;
  /** null: the note was changed. */
  status: CvLeadStatus | null;
  stage_label: string | null;
  interview_at: string | null;
}
export interface CvLead {
  id: string;
  full_name: string;
  phone: string;
  email: string;
  /** null: a field that is not in the list. */
  category: string | null;
  /** That field in their words; null too on CVs sent before the page asked. */
  category_other: string | null;
  governorate: string;
  experience: string | null;
  expected_salary: number | null;
  message: string | null;
  link: string | null;
  file_name: string | null;
  has_cv: boolean;
  status: CvLeadStatus;
  interview_at: string | null;
  stage_label: string | null;
  note: string | null;
  history?: CvLeadStep[];
  created_at: string;
  sent_at: string;
}
export interface CvLeadsPage {
  items: CvLead[];
  next_cursor: string | null;
  /** How many the filters match, on all pages. */
  total: number;
  /** How many are still new, whatever the filters. */
  new_total: number;
  stage_labels: string[];
}

export const CV_LEAD_STATUS: Record<CvLeadStatus, string> = {
  new: 'جديد',
  contacted: 'اتكلمنا معاه',
  suitable: 'مناسب',
  interview: 'معاد انترفيو',
  no_show: 'مجاش المقابلة',
  no_answer: 'مردش',
  hired: 'اتعيّن',
  unsuitable: 'مش مناسب',
  custom: 'مرحلة تانية',
};

/** Only these are passed on, whatever the address of the page contains. */
export const CV_LEAD_FILTERS = ['q', 'category', 'governorate', 'experience', 'status'] as const;
export type CvLeadQuery = Partial<Record<(typeof CV_LEAD_FILTERS)[number] | 'cursor' | 'limit', string>>;

export const getCvLeads = (query: CvLeadQuery, token: string) => {
  const qs = new URLSearchParams(Object.entries(query).filter((e): e is [string, string] => Boolean(e[1])));
  return call<CvLeadsPage>(`/v1/admin/cv-leads${qs.size ? `?${qs}` : ''}`, { token });
};
export const markCvLead = (id: string, update: CvLeadUpdate, token: string) =>
  call<unknown>(`/v1/admin/cv-leads/${encodeURIComponent(id)}`, { method: 'PATCH', token, body: update });
export const deleteCvLead = (id: string, token: string) =>
  call<unknown>(`/v1/admin/cv-leads/${encodeURIComponent(id)}`, { method: 'DELETE', token });
