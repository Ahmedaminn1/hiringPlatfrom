import { BaseRepository } from '../../db/base-repository.js';
import type { PlanInput } from './schemas.js';

export interface UsageRow {
  code: string;
  name_ar: string;
  status: string;
  current_period_start: Date | string;
  current_period_end: Date | string;
  job_posts_limit: number | null;
  cv_limit: number | null;
  job_posts_used: number;
  cvs_used: number;
}

export type PlanRow = Record<string, unknown>;
export type SubscriptionRow = PlanRow & {
  status: string;
  founding_partner: boolean;
  current_period_end: Date | string | null;
  cancelled_at: Date | string | null;
  payment_method: string | null;
};

export class PlanRepository extends BaseRepository {
  activePlans(): Promise<PlanRow[]> {
    return this.many<PlanRow>(
      `SELECT code, name_ar, price_egp::float8 AS price_egp, max_open_jobs, max_team_members, monthly_applicants_limit,
              monthly_sms_limit, talent_pool_enabled, voice_interview_enabled, post_hire_enabled, export_enabled, support_level,
              duration_days, job_posts_limit, cv_limit
         FROM app.plans WHERE active ORDER BY sort_order`,
    );
  }

  /** The subscription of the company in the session (row-level security picks it), with its plan. */
  currentSubscription(): Promise<SubscriptionRow | null> {
    return this.maybeOne<SubscriptionRow>(
      `SELECT p.code, p.name_ar, p.price_egp::float8 AS price_egp, p.max_open_jobs, p.max_team_members, p.monthly_applicants_limit,
              p.monthly_sms_limit, p.talent_pool_enabled, p.voice_interview_enabled, p.post_hire_enabled, p.export_enabled, p.support_level,
              p.duration_days, p.job_posts_limit, p.cv_limit,
              app.effective_subscription_status(s.company_id) AS status,
              s.founding_partner, s.current_period_end, s.cancelled_at, s.payment_method
         FROM app.company_subscriptions s JOIN app.plans p ON p.code = s.plan_code`,
    );
  }

  /** Every plan, stopped ones included, with how many companies are on it. */
  allPlans(): Promise<PlanRow[]> {
    return this.many<PlanRow>(
      `SELECT p.code, p.name_ar, p.price_egp::float8 AS price_egp, p.duration_days, p.job_posts_limit, p.cv_limit, p.active,
              (SELECT count(*)::int FROM app.company_subscriptions s WHERE s.plan_code = p.code) AS companies
         FROM app.plans p ORDER BY p.active DESC, p.sort_order`,
    );
  }

  save(code: string | null, i: PlanInput): Promise<string> {
    return this.scalar<string>('SELECT app.save_plan($1, $2, $3, $4, $5, $6, $7) AS v', [
      code,
      i.name,
      i.price_egp,
      i.duration_days,
      i.job_posts_limit,
      i.cv_limit,
      i.active,
    ]);
  }

  assign(companyId: string, plan: string): Promise<Date | string> {
    return this.scalar<Date | string>('SELECT app.assign_plan($1, $2) AS v', [companyId, plan]);
  }

  /** What the company used since its current period began. Row-level security: the company itself, or an admin. */
  usage(companyId: string | null): Promise<UsageRow | null> {
    return this.maybeOne<UsageRow>(
      `SELECT p.code, p.name_ar, app.effective_subscription_status(s.company_id) AS status,
              s.current_period_start, s.current_period_end, p.job_posts_limit, p.cv_limit,
              (SELECT count(*)::int FROM app.jobs j WHERE j.company_id = s.company_id AND j.published_at >= s.current_period_start) AS job_posts_used,
              (SELECT count(*)::int FROM app.cv_opens o WHERE o.company_id = s.company_id AND o.opened_at >= s.current_period_start) AS cvs_used
         FROM app.company_subscriptions s JOIN app.plans p ON p.code = s.plan_code
        WHERE s.company_id = coalesce($1::uuid, app.current_company())`,
      [companyId],
    );
  }
}
