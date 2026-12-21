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

/** A skill the candidate lists: a name and, if they want, how well they know it (1 beginner, 2 good, 3 expert). */
export const SkillValue = z.object({ name: line(80), level: z.number().int().min(1).max(3).optional() }).strict();
export type SkillValue = z.infer<typeof SkillValue>;

/** A degree: what, where, and the year it ended (or ends). */
export const EducationValue = z.object({ degree: line(120), school: line(120), year: z.string().regex(/^\d{4}$/) }).strict();
export type EducationValue = z.infer<typeof EducationValue>;

export const LINK_KINDS = ['linkedin', 'github', 'portfolio', 'behance', 'other'] as const;
/** The host each named kind has to be on, so a "GitHub" link cannot point somewhere else. */
const LINK_HOSTS: Partial<Record<(typeof LINK_KINDS)[number], string[]>> = {
  linkedin: ['linkedin.com'],
  github: ['github.com'],
  behance: ['behance.net'],
};

/** A link the candidate shows on the profile and the CV. Kept as an "other" fact: {kind: 'link', site, url}. https only. */
export const LinkValue = z
  .object({
    kind: z.literal('link'),
    site: z.enum(LINK_KINDS),
    url: z.string().trim().max(300),
  })
  .strict()
  .superRefine((v, ctx) => {
    let u: URL;
    try {
      u = new URL(v.url);
    } catch {
      ctx.addIssue({ code: 'custom', message: 'not a link', path: ['url'] });
      return;
    }
    const host = u.hostname.toLowerCase().replace(/^www\./, '');
    const allowed = LINK_HOSTS[v.site];
    const bad =
      u.protocol !== 'https:' ||
      u.username !== '' ||
      u.password !== '' ||
      !host.includes('.') ||
      (allowed !== undefined && !allowed.some((h) => host === h || host.endsWith(`.${h}`)));
    if (bad) ctx.addIssue({ code: 'custom', message: 'link not allowed', path: ['url'] });
  })
  .transform((v) => ({ ...v, url: new URL(v.url).toString() }));
export type LinkValue = z.infer<typeof LinkValue>;

/** A project the candidate built: a name, what it is, and an optional https link (a repo or a live site). Kept as an "other" fact: {kind: 'project', ...}. */
export const ProjectValue = z
  .object({
    kind: z.literal('project'),
    name: line(120),
    description: z.string().trim().max(1000).optional(),
    url: z.string().trim().max(300).optional(),
  })
  .strict()
  .superRefine((v, ctx) => {
    if (!v.url) return;
    try {
      const u = new URL(v.url);
      if (u.protocol !== 'https:' || u.username !== '' || u.password !== '' || !u.hostname.includes('.')) throw new Error('bad');
    } catch {
      ctx.addIssue({ code: 'custom', message: 'link not allowed', path: ['url'] });
    }
  })
  .transform((v) => ({ ...v, url: v.url ? new URL(v.url).toString() : undefined }));
export type ProjectValue = z.infer<typeof ProjectValue>;

/** What an "other" fact can hold: a link or a project. */
export const OtherValue = z.union([LinkValue, ProjectValue]);

/** addFact: the candidate writes an experience, a skill, a degree or a link themselves. */
export const FactCreate = z.discriminatedUnion('fact_type', [
  z.object({ fact_type: z.literal('experience'), value: ExperienceValue }).strict(),
  z.object({ fact_type: z.literal('skill'), value: SkillValue }).strict(),
  z.object({ fact_type: z.literal('education'), value: EducationValue }).strict(),
  z.object({ fact_type: z.literal('other'), value: OtherValue }).strict(),
]);
export type FactCreate = z.infer<typeof FactCreate>;
