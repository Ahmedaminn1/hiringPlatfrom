import type { AuditEntry } from './company';
import { call } from './candidate';
import type { Tokens } from './session';

export const adminLogin = (email: string, password: string, totp?: string) =>
  call<Tokens>('/v1/auth/staff/login', { method: 'POST', body: { email, password, ...(totp ? { totp } : {}) } });

export interface ReviewItem {
  id: string;
  title: string;
  description: string;
  city: string;
  employment_type: string;
  workplace: string;
  company_name: string;
  company_verification: string;
  submitted_at: string;
  times_returned: number;
  schedule: { work_days: number[] | null; start_time: string | null; end_time: string | null; weekly_hours: number | null };
  salary: { min: number | null; max: number | null; basis: string | null; show_in_ad: boolean };
  requirements: { kind: 'must' | 'nice'; text: string }[];
  flags: string[];
}

export const getReviewQueue = (token: string) => call<ReviewItem[]>('/v1/admin/jobs/review-queue', { token });
export const reviewJob = (
  id: string,
  body: { decision: 'publish' | 'return_to_company'; reason_code?: string; note?: string },
  token: string,
) => call<unknown>(`/v1/admin/jobs/${encodeURIComponent(id)}/review`, { method: 'POST', token, body });

export interface CompanyLead {
  id: string;
  company_name: string;
  contact_name: string;
  phone: string;
  email: string | null;
  need: string;
  industry?: string | null;
  city?: string | null;
  founded_year?: number | null;
  website?: string | null;
  about?: string | null;
  status: 'new' | 'contacted' | 'converted' | 'rejected';
  created_at: string;
}

export const getCompanyLeads = (token: string) => call<CompanyLead[]>('/v1/admin/company-leads', { token });

export interface CompanyInput {
  name: string;
  industry?: string;
  owner_name: string;
  owner_email: string;
  lead_id?: string;
}

export const createCompany = (body: CompanyInput, token: string) =>
  call<{ company_id: string; owner_staff_id: string; setup_link: string; setup_link_expires_at: string; emailed?: boolean }>(
    '/v1/admin/companies',
    {
      method: 'POST',
      token,
      body,
    },
  );

export interface AdminReport {
  id: string;
  target_kind: string;
  reason_code: string;
  status: 'open' | 'decided';
  priority: number;
  company_id: string | null;
  job_id: string | null;
  body: string | null;
  created_at: string;
  overdue: boolean;
}
export interface AdminAppeal {
  id: string;
  kind: string;
  body: string;
  status: string;
  due_at: string;
  overdue: boolean;
}
export interface DeletionRequest {
  id: string;
  candidate_id: string;
  status: string;
  due_at: string;
  overdue: boolean;
}

export const getReports = (token: string) => call<AdminReport[]>('/v1/admin/reports', { token });
export const decideReport = (id: string, body: { decision: 'upheld' | 'dismissed'; resolution: string }, token: string) =>
  call<unknown>(`/v1/admin/reports/${encodeURIComponent(id)}/decision`, { method: 'POST', token, body });
/** Takes a published job off the site (status hidden). The company can answer and the admin can bring it back. */
export const hideJob = (jobId: string, note: string, token: string) =>
  call<unknown>('/v1/admin/actions', {
    method: 'POST',
    token,
    body: { action: 'hide_job', target_type: 'job', target_id: jobId, reason_code: 'report_confirmed', note },
  });
export const getAppeals = (token: string) => call<AdminAppeal[]>('/v1/admin/appeals', { token });
export const resolveAppeal = (id: string, body: { decision: 'accepted' | 'rejected'; resolution_note: string }, token: string) =>
  call<unknown>(`/v1/admin/appeals/${encodeURIComponent(id)}/resolve`, { method: 'POST', token, body });
export const getDeletions = (token: string) => call<DeletionRequest[]>('/v1/admin/deletion-requests', { token });
export const executeDeletion = (id: string, token: string) =>
  call<unknown>(`/v1/admin/deletion-requests/${encodeURIComponent(id)}/execute`, { method: 'POST', token });

export interface JobRun {
  id: string;
  task: string;
  started_at: string;
  ok: boolean | null;
  error: string | null;
}
export const getSettings = (token: string) => call<Record<string, unknown>>('/v1/admin/settings', { token });
export const saveSettings = (changes: Record<string, number | boolean>, token: string) =>
  call<unknown>('/v1/admin/settings', { method: 'PATCH', token, body: changes });
export const getAdminAudit = (token: string, cursor?: string) =>
  call<AuditEntry[]>(`/v1/admin/audit-log${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ''}`, { token });
export const getJobRuns = (token: string) => call<JobRun[]>('/v1/admin/job-runs?limit=50', { token });

export interface AdminCompany {
  /** Taken off the admin's companies list. Missing while the API is older than the website. */
  hidden?: boolean;
  id: string;
  name: string;
  status: string;
  verification: string;
  owner_staff_id: string | null;
  owner_name: string | null;
  owner_email: string | null;
  plan_code: string | null;
  subscription_status: string | null;
  current_period_end: string | null;
  jobs_count: number;
  applicants_count: number;
}
export interface Plan {
  code: string;
  name_ar: string;
  price_egp: number;
}

const companyPath = (id: string, rest: string) => `/v1/admin/companies/${encodeURIComponent(id)}/${rest}`;
export const getAdminCompanies = (token: string) => call<AdminCompany[]>('/v1/admin/companies', { token });
export const setListed = (kind: 'companies' | 'applicants', id: string, hidden: boolean, token: string) =>
  call<null>(`/v1/admin/${kind}/${encodeURIComponent(id)}/listed`, { method: 'POST', token, body: { hidden } });
export const getPlans = () => call<Plan[]>('/v1/plans');
export const startTrial = (id: string, body: { plan: string; founding_partner: boolean }, token: string) =>
  call<unknown>(companyPath(id, 'subscription/trial'), { method: 'POST', token, body });
export const recordPayment = (id: string, body: { plan: string; amount_egp: number; provider_ref: string; days: number }, token: string) =>
  call<unknown>(companyPath(id, 'subscription/payments'), { method: 'POST', token, body });
export const recordVerificationCall = (id: string, body: { result: string; phone_called: string }, token: string) =>
  call<unknown>(companyPath(id, 'verification-calls'), { method: 'POST', token, body });
export const decideVerification = (id: string, body: { decision: string; reason_code?: string; note?: string }, token: string) =>
  call<unknown>(companyPath(id, 'verification-decision'), { method: 'POST', token, body });
export const newSetupLink = (staffId: string, token: string) =>
  call<{ setup_link: string; setup_link_expires_at: string; emailed?: boolean }>(
    `/v1/admin/staff/${encodeURIComponent(staffId)}/setup-link`,
    {
      method: 'POST',
      token,
    },
  );

export interface CompanyDocument {
  id: string;
  doc_type: string;
  status: string;
  created_at: string;
}
export const listCompanyDocuments = (id: string, token: string) => call<CompanyDocument[]>(companyPath(id, 'documents'), { token });

export interface CompanyJob {
  id: string;
  slug: string;
  title: string;
  city: string;
  status: string;
  published_at: string | null;
  created_at: string;
  applicants: number;
  shortlisted: number;
}
export interface JobApplicant {
  id: string;
  /** Missing while the API is older than the website. */
  candidate_id?: string;
  candidate_name: string;
  candidate_city: string | null;
  status: string;
  submitted_at: string;
}
export interface JobApplicants {
  job: { id: string; company_id: string; title: string; status: string };
  applicants: JobApplicant[];
}
export interface ListedJob {
  id: string;
  company_id: string;
  company_name: string;
  title: string;
  city: string;
  status: string;
  created_at: string;
  applicants: number;
  has_logo?: boolean;
}
export const getAdminJobs = (q: string, company: string, token: string) => {
  const query = new URLSearchParams({ ...(q ? { q } : {}), ...(company ? { company } : {}) }).toString();
  return call<ListedJob[]>(`/v1/admin/jobs${query ? `?${query}` : ''}`, { token });
};
export const getCompanyJobs = (id: string, token: string) => call<CompanyJob[]>(companyPath(id, 'jobs'), { token });
export const getJobApplicants = (jobId: string, token: string) =>
  call<JobApplicants>(`/v1/admin/jobs/${encodeURIComponent(jobId)}/applicants`, { token });
/** Stops a company: its jobs leave the site and it takes no new applicants, interviews or offers. A senior admin does it alone. */
export const setCompanySuspended = (id: string, suspended: boolean, body: { reason_code: string; note?: string }, token: string) =>
  call<unknown>('/v1/admin/actions', {
    method: 'POST',
    token,
    body: { action: suspended ? 'suspend_company' : 'unsuspend_company', target_type: 'company', target_id: id, ...body },
  });

export interface Applicant {
  id: string;
  full_name: string;
  city: string | null;
  applications_count: number;
  last_applied_at: string;
}
export interface ApplicantProfile {
  candidate: { id: string; full_name: string; city: string | null; job_search_status: string | null };
  facts: { id: string; fact_type: string; value: Record<string, unknown> }[];
  /** Missing while the API is older than the website. */
  contact?: { phone_e164: string; email: string | null } | null;
  applications: {
    id: string;
    job_id: string;
    job_title: string;
    company_id: string;
    company_name: string;
    status: string;
    submitted_at: string;
  }[];
}
export const getApplicants = (q: string, hidden: boolean, token: string) => {
  const query = new URLSearchParams({ ...(q ? { q } : {}), ...(hidden ? { hidden: '1' } : {}) }).toString();
  return call<Applicant[]>(`/v1/admin/applicants${query ? `?${query}` : ''}`, { token });
};
export const getApplicantProfile = (id: string, token: string) =>
  call<ApplicantProfile>(`/v1/admin/applicants/${encodeURIComponent(id)}`, { token });

export interface AdminPlan {
  code: string;
  name_ar: string;
  price_egp: number;
  duration_days: number;
  job_posts_limit: number | null;
  cv_limit: number | null;
  active: boolean;
  companies: number;
}
export interface PlanInput {
  name: string;
  price_egp: number;
  duration_days: number;
  job_posts_limit: number | null;
  cv_limit: number | null;
  active: boolean;
}
export interface CompanyPlanUsage {
  code: string;
  name_ar: string;
  status: string;
  current_period_start: string;
  current_period_end: string;
  job_posts_limit: number | null;
  cv_limit: number | null;
  job_posts_used: number;
  cvs_used: number;
}
export const getAdminPlans = (token: string) => call<AdminPlan[]>('/v1/admin/plans', { token });
export const createPlan = (body: PlanInput, token: string) => call<unknown>('/v1/admin/plans', { method: 'POST', token, body });
export const updatePlan = (code: string, body: PlanInput, token: string) =>
  call<unknown>(`/v1/admin/plans/${encodeURIComponent(code)}`, { method: 'PUT', token, body });
export const getCompanyPlan = (id: string, token: string) => call<CompanyPlanUsage>(companyPath(id, 'plan'), { token });
export const assignPlan = (id: string, plan: string, token: string) =>
  call<unknown>(companyPath(id, 'plan'), { method: 'PUT', token, body: { plan } });

export interface OtpDay {
  /** YYYY-MM-DD, Cairo. */
  day: string;
  sent: number;
  delivered: number;
  read: number;
  failed: number;
}
export const getOtpStats = (days: number, token: string) => call<OtpDay[]>(`/v1/admin/whatsapp/stats?days=${days}`, { token });
