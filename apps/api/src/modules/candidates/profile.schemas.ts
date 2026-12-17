import { z } from 'zod';
import { line } from '../../shared/schemas.js';

/** updateMyProfile: only the fields given change. The phone changes only through OTP (never here). */
export const ProfileUpdate = z
  .object({
    full_name: line(120),
    city: line(80),
    area: line(80),
    job_search_status: z.enum(['immediate', 'open_to_offers', 'not_looking']),
    email: z.string().trim().toLowerCase().email().max(254),
  })
  .partial()
  .strict()
  .refine((v) => Object.keys(v).length > 0, { message: 'nothing to update' });
export type ProfileUpdate = z.infer<typeof ProfileUpdate>;

/** confirmOrCorrectFact. A correction carries the new value. */
export const FactAction = z
  .object({
    action: z.enum(['confirm', 'correct', 'delete']),
    value: z.record(z.string(), z.unknown()).optional(),
  })
  .refine((v) => v.action !== 'correct' || (v.value !== undefined && JSON.stringify(v.value).length <= 4000), {
    message: 'a correction needs a value',
    path: ['value'],
  });
export type FactAction = z.infer<typeof FactAction>;

/** One work experience, as it is stored in a profile fact: month precision, `to` empty while the job is current. */
export const ExperienceValue = z
  .object({
    title: line(120),
    company: line(120),
    from: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
    to: z
      .string()
      .regex(/^\d{4}-(0[1-9]|1[0-2])$/)
      .nullable(),
    description: z.string().trim().max(1000).optional(),
  })
  .strict()
  .refine((v) => v.to === null || v.to >= v.from, { message: 'the end is before the start', path: ['to'] });
export type ExperienceValue = z.infer<typeof ExperienceValue>;

/** addFact: the candidate writes an experience themselves. */
export const FactCreate = z.object({ fact_type: z.literal('experience'), value: ExperienceValue }).strict();
export type FactCreate = z.infer<typeof FactCreate>;
