import { z } from 'zod';

const PlanCode = z.string().regex(/^[a-z0-9_]{2,40}$/);

export const TrialInput = z
  .object({
    plan: PlanCode.default('growth'),
    days: z.number().int().min(1).max(365).optional(),
    founding_partner: z.boolean().default(false),
  })
  .strict();
export type TrialInput = z.infer<typeof TrialInput>;

export const ManualPaymentInput = z
  .object({
    plan: PlanCode,
    amount_egp: z.number().min(0).max(1_000_000),
    provider_ref: z.string().trim().min(3).max(100),
    days: z.number().int().min(1).max(366).default(30),
  })
  .strict();
export type ManualPaymentInput = z.infer<typeof ManualPaymentInput>;

const Limit = z.number().int().min(1).max(100_000).nullable();

export const PlanInput = z
  .object({
    name: z.string().trim().min(2).max(60),
    price_egp: z.number().min(0).max(1_000_000),
    duration_days: z.number().int().min(1).max(3650),
    job_posts_limit: Limit,
    cv_limit: Limit,
    active: z.boolean().default(true),
  })
  .strict();
export type PlanInput = z.infer<typeof PlanInput>;

export const AssignPlanInput = z.object({ plan: PlanCode }).strict();
