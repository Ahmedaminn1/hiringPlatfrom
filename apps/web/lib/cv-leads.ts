import { call } from './candidate';

// CVs left on /cv by people with no account: the page sends them, the admin reads them.

export const sendCvLead = (form: FormData, visitorIp?: string) => call<unknown>('/v1/public/cv-leads', { method: 'POST', form, visitorIp });

export type CvLeadStatus = 'new' | 'contacted' | 'unsuitable';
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
}

export const CV_LEAD_STATUS: Record<CvLeadStatus, string> = {
  new: 'جديد',
  contacted: 'اتكلمنا معاه',
  unsuitable: 'مش مناسب',
};

/** Only these are passed on, whatever the address of the page contains. */
export const CV_LEAD_FILTERS = ['q', 'category', 'governorate', 'experience', 'status'] as const;
export type CvLeadQuery = Partial<Record<(typeof CV_LEAD_FILTERS)[number] | 'cursor' | 'limit', string>>;

export const getCvLeads = (query: CvLeadQuery, token: string) => {
  const qs = new URLSearchParams(Object.entries(query).filter((e): e is [string, string] => Boolean(e[1])));
  return call<CvLeadsPage>(`/v1/admin/cv-leads${qs.size ? `?${qs}` : ''}`, { token });
};
export const markCvLead = (id: string, status: string, token: string) =>
  call<unknown>(`/v1/admin/cv-leads/${encodeURIComponent(id)}`, { method: 'PATCH', token, body: { status } });
export const deleteCvLead = (id: string, token: string) =>
  call<unknown>(`/v1/admin/cv-leads/${encodeURIComponent(id)}`, { method: 'DELETE', token });
