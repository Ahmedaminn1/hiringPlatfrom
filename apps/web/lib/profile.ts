import { call } from './candidate';

export interface Fact {
  id: string;
  fact_type: string;
  value: Record<string, unknown>;
  status: string;
  source_excerpt: string | null;
}
export interface Profile {
  full_name: string;
  phone_e164: string;
  city: string | null;
  area: string | null;
  email: string | null;
  job_search_status: string | null;
  needs_refresh: boolean;
  completeness_pct: number;
  facts: Fact[];
}
export interface Consent {
  id: string;
  purpose_label_ar: string;
  granted_at: string;
  withdrawn_at: string | null;
}

export const getProfile = (token: string) => call<Profile>('/v1/me/profile', { token });
export const updateProfile = (body: Record<string, string>, token: string) =>
  call<Profile>('/v1/me/profile', { method: 'PATCH', token, body });
export const actOnFact = (id: string, action: 'confirm' | 'delete', token: string) =>
  call<unknown>(`/v1/me/facts/${encodeURIComponent(id)}`, { method: 'PATCH', token, body: { action } });
export const getConsents = (token: string) => call<Consent[]>('/v1/me/consents', { token });
export const withdrawConsent = (id: string, token: string) =>
  call<unknown>(`/v1/me/consents/${encodeURIComponent(id)}/withdraw`, { method: 'POST', token });

export interface ExperienceInput {
  title: string;
  company: string;
  from: string;
  to: string | null;
  description?: string;
}
export const addExperience = (value: ExperienceInput, token: string) =>
  call<unknown>('/v1/me/facts', { method: 'POST', token, body: { fact_type: 'experience', value } });
export const correctExperience = (id: string, value: ExperienceInput, token: string) =>
  call<unknown>(`/v1/me/facts/${encodeURIComponent(id)}`, { method: 'PATCH', token, body: { action: 'correct', value } });

export interface SkillInput {
  name: string;
  level?: 1 | 2 | 3;
}
export interface EducationInput {
  degree: string;
  school: string;
  year: string;
}
export const addSkill = (value: SkillInput, token: string) =>
  call<unknown>('/v1/me/facts', { method: 'POST', token, body: { fact_type: 'skill', value } });
export const addEducation = (value: EducationInput, token: string) =>
  call<unknown>('/v1/me/facts', { method: 'POST', token, body: { fact_type: 'education', value } });

export interface ProjectInput {
  name: string;
  description?: string;
  url?: string;
}
export const addProject = (value: ProjectInput, token: string) =>
  call<unknown>('/v1/me/facts', { method: 'POST', token, body: { fact_type: 'other', value: { kind: 'project', ...value } } });

export interface LinkInput {
  site: string;
  url: string;
}
export const addLink = (value: LinkInput, token: string) =>
  call<unknown>('/v1/me/facts', { method: 'POST', token, body: { fact_type: 'other', value: { kind: 'link', ...value } } });
