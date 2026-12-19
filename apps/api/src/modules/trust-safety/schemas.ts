import { z } from 'zod';

export const ReportInput = z
  .object({
    reason_code: z.enum(['money_request', 'sensitive_data_request', 'fake_job', 'discriminatory', 'misleading', 'other']),
    body: z.string().max(2000).optional(),
    evidence_key: z.string().max(300).optional(),
  })
  .strict();
export type ReportInput = z.infer<typeof ReportInput>;

export const CandidateReportInput = z
  .object({ reason_code: z.enum(['fake_data', 'inappropriate_behavior', 'other']), body: z.string().max(2000).optional() })
  .strict();
export type CandidateReportInput = z.infer<typeof CandidateReportInput>;

export const ReportsQuery = z
  .object({ status: z.enum(['open', 'escalated', 'decided']).optional(), priority: z.coerce.number().int().min(1).max(2).optional() })
  .strict();
export type ReportsQuery = z.infer<typeof ReportsQuery>;

export const ReportDecisionInput = z.object({ decision: z.enum(['upheld', 'dismissed']), resolution: z.string().max(2000) }).strict();
export type ReportDecisionInput = z.infer<typeof ReportDecisionInput>;

export const HideResponseInput = z.object({ response: z.string().max(2000) }).strict();
export type HideResponseInput = z.infer<typeof HideResponseInput>;

export const HideDecisionInput = z.object({ decision: z.enum(['restored', 'kept_hidden']), reason: z.string().max(2000) }).strict();
export type HideDecisionInput = z.infer<typeof HideDecisionInput>;

export const VerificationCallInput = z
  .object({
    result: z.enum(['passed', 'failed', 'no_answer']),
    phone_called: z.string().trim().min(5).max(30),
    note: z.string().max(1000).optional(),
  })
  .strict();
export type VerificationCallInput = z.infer<typeof VerificationCallInput>;

export const VerificationDecisionInput = z
  .object({
    decision: z.enum(['verified', 'needs_correction', 'rejected']),
    reason_code: z.enum(['doc_expired', 'name_mismatch', 'phone_not_company', 'activity_not_suitable', 'docs_unclear', 'other']).optional(),
    note: z.string().max(1000).optional(),
  })
  .strict();
export type VerificationDecisionInput = z.infer<typeof VerificationDecisionInput>;

const optionalText = (max: number) => z.string().trim().max(max).optional();

/** The company's contact details and map point. Phone and email are optional; the point needs both numbers or neither. */
export const CompanyContactInput = z
  .object({
    phone: z
      .string()
      .trim()
      .regex(/^\+?[0-9 ()-]{7,20}$/)
      .or(z.literal(''))
      .optional(),
    email: z.string().trim().max(200).email().or(z.literal('')).optional(),
    address: optionalText(300),
    lat: z.number().min(21.5).max(32).nullable().optional(),
    lng: z.number().min(24.5).max(37).nullable().optional(),
    about: optionalText(1500),
    city: optionalText(60),
    benefits: z.array(z.string().trim().max(120)).max(10).optional(),
  })
  .strict()
  .refine((v) => (v.lat == null) === (v.lng == null), { message: 'lat and lng come together', path: ['lat'] });
export type CompanyContactInput = z.infer<typeof CompanyContactInput>;
