import { call } from './candidate';

export interface JobAlerts {
  enabled: boolean;
  consent_id: string | null;
  has_email: boolean;
  categories: string[];
  text_version: string | null;
  text_ar: string | null;
}

export const getJobAlerts = (token: string) => call<JobAlerts>('/v1/me/job-alerts', { token });
export const setJobAlerts = (categories: string[], token: string) =>
  call<JobAlerts>('/v1/me/job-alerts', { method: 'PUT', token, body: { categories } });
export const grantJobAlertsConsent = (text_version: string, token: string) =>
  call<unknown>('/v1/me/consents', { method: 'POST', token, body: { purpose: 'job_alerts', text_version } });
export const withdrawConsent = (id: string, token: string) =>
  call<unknown>(`/v1/me/consents/${encodeURIComponent(id)}/withdraw`, { method: 'POST', token });
/** The signed link in the email: no sign-in, the API checks the signature. */
export const unsubscribeJobAlerts = (c: string, s: string) =>
  call<{ unsubscribed: boolean }>('/v1/public/job-alerts/unsubscribe', { method: 'POST', body: { c, s } });
