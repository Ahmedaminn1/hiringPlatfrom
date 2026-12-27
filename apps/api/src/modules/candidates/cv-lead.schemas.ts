import { z } from 'zod';
import { CATEGORIES, GOVERNORATES, line } from '../../shared/schemas.js';

/** The sentence the visitor ticks. Its words are in migration 079; new words take a new name. */
export const CV_CONSENT_VERSION = 'cv-form-v1';

export const EXPERIENCE_BANDS = ['student', '0-2', '3-5', '6+'] as const;
/** A field that is not in the list. The database keeps it as null. */
const OTHER = 'other';

/** createCvLead, from a multipart form: every value arrives as text. */
export const CvLeadInput = z
  .object({
    full_name: line(120).refine((v) => v.length >= 2),
    phone: z.string().regex(/^\+[1-9][0-9]{7,14}$/),
    email: z.string().trim().toLowerCase().email().max(254),
    category: z.enum([...CATEGORIES, OTHER]).transform((v) => (v === OTHER ? null : v)),
    governorate: z.enum(GOVERNORATES),
    experience: z.enum(EXPERIENCE_BANDS).optional(),
    expected_salary: z
      .string()
      .regex(/^[0-9]{1,7}$/)
      .transform(Number)
      .refine((n) => n >= 1 && n <= 1_000_000)
      .optional(),
    message: z.string().trim().max(2000).optional(),
    link: z
      .string()
      .trim()
      .max(300)
      .regex(/^https?:\/\//)
      .url()
      .optional(),
    consent_version: z.literal(CV_CONSENT_VERSION),
    /** Their field in their own words, when it is not in the list. The page asks for it; a form opened before it did has none. */
    category_other: line(80)
      .refine((v) => v.length >= 2)
      .optional(),
  })
  .transform((v) => (v.category === null ? v : { ...v, category_other: undefined }));
export type CvLeadInput = z.infer<typeof CvLeadInput>;

export const CV_LEAD_STATUSES = [
  'new',
  'contacted',
  'suitable',
  'interview',
  'no_show',
  'no_answer',
  'hired',
  'unsuitable',
  'custom',
] as const;
/** A new stage, a new note, or both. An interview comes with its time and a stage in the admin's words with those words. */
export const CvLeadUpdate = z
  .object({
    status: z.enum(CV_LEAD_STATUSES).optional(),
    interview_at: z.string().datetime().optional(),
    stage_label: line(60)
      .refine((v) => v.length >= 2)
      .optional(),
    /** Empty takes the note away. */
    note: z.string().trim().max(500).optional(),
    /** Who on the team did it, as typed. Without it the history names the signed-in account. */
    done_by: line(60)
      .refine((v) => v.length >= 2)
      .optional(),
  })
  .strict()
  .refine((v) => v.status !== undefined || v.note !== undefined)
  .refine((v) => v.status !== 'interview' || v.interview_at !== undefined, { path: ['interview_at'] })
  .refine((v) => v.status !== 'custom' || v.stage_label !== undefined, { path: ['stage_label'] });
export type CvLeadUpdate = z.infer<typeof CvLeadUpdate>;

export const CvLeadsQuery = z
  .object({
    q: z.string().trim().max(100).optional(),
    category: z.enum([...CATEGORIES, OTHER]).optional(),
    governorate: z.enum(GOVERNORATES).optional(),
    experience: z.enum(EXPERIENCE_BANDS).optional(),
    status: z.enum(CV_LEAD_STATUSES).optional(),
    cursor: z.string().max(300).optional(),
    limit: z.coerce.number().int().min(1).max(100).default(30),
  })
  .strict();
export type CvLeadsQuery = z.infer<typeof CvLeadsQuery>;
