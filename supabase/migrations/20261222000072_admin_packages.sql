-- الأدمن هو اللي بيعمل الباقات ويحطها للشركات.
-- الباقة: سعر، مدة، عدد إعلانات الوظايف خلال المدة، وعدد الـ CVs اللي الشركة تفتحها خلال المدة.
-- حد فاضي (NULL) معناه مفيش حد، فالباقات الموجودة بتفضل شغالة زي ما هي لحد ما الأدمن يعدّلها.

ALTER TABLE app.plans
  ADD COLUMN duration_days   int NOT NULL DEFAULT 30 CHECK (duration_days BETWEEN 1 AND 3650),
  ADD COLUMN job_posts_limit int CHECK (job_posts_limit > 0),
  ADD COLUMN cv_limit        int CHECK (cv_limit > 0);

-- الـ CV اللي اتفتح مرة بيفضل مفتوح للشركة، ومابيتحسبش تاني. العدّ من بداية مدة الباقة الحالية.
CREATE TABLE app.cv_opens (
  company_id   uuid NOT NULL REFERENCES app.companies(id) ON DELETE CASCADE,
  candidate_id uuid NOT NULL REFERENCES app.candidates(id) ON DELETE CASCADE,
  opened_by    uuid NOT NULL,
  opened_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (company_id, candidate_id)
);
CREATE INDEX ON app.cv_opens (company_id, opened_at);
ALTER TABLE app.cv_opens ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.cv_opens FORCE ROW LEVEL SECURITY;
CREATE POLICY cv_opens_read ON app.cv_opens FOR SELECT USING (app.is_admin() OR company_id = app.current_company());
-- الكتابة من app.open_cv بس (SECURITY DEFINER)
REVOKE ALL ON app.cv_opens FROM PUBLIC, app_user;
GRANT SELECT ON app.cv_opens TO app_user;

-- true: الشركة تقدر تشوف الـ CV (كان مفتوح، أو اتفتح دلوقتي). false: الرصيد خلص أو الاشتراك انتهى.
CREATE FUNCTION app.open_cv(p_application uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE comp uuid := app.current_company(); cand uuid; lim int; since timestamptz; used int;
BEGIN
  IF app.ctx('actor_kind') IS DISTINCT FROM 'staff' OR comp IS NULL THEN RAISE EXCEPTION 'forbidden'; END IF;
  SELECT a.candidate_id INTO cand FROM app.applications a WHERE a.id = p_application AND a.company_id = comp AND a.status <> 'draft';
  IF cand IS NULL THEN RAISE EXCEPTION 'application_not_found'; END IF;
  -- قفل صف الاشتراك: فتحتين في نفس اللحظة مايعدّوش الحد
  SELECT p.cv_limit, s.current_period_start INTO lim, since
    FROM app.company_subscriptions s JOIN app.plans p ON p.code = s.plan_code WHERE s.company_id = comp FOR UPDATE OF s;
  IF EXISTS (SELECT 1 FROM app.cv_opens WHERE company_id = comp AND candidate_id = cand) THEN RETURN true; END IF;
  IF lim IS NOT NULL THEN
    IF NOT app.subscription_allows_activity(comp) THEN RETURN false; END IF;
    SELECT count(*) INTO used FROM app.cv_opens WHERE company_id = comp AND opened_at >= since;
    IF used >= lim THEN RETURN false; END IF;
  END IF;
  INSERT INTO app.cv_opens(company_id, candidate_id, opened_by) VALUES (comp, cand, app.current_user_id());
  RETURN true;
END $$;

-- p_code فاضي = باقة جديدة.
CREATE FUNCTION app.save_plan(p_code text, p_name text, p_price numeric, p_days int, p_jobs int, p_cvs int, p_active boolean)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE adm uuid := app.require_admin(); v_code text := p_code; v_name text := btrim(p_name);
BEGIN
  IF coalesce(length(v_name), 0) NOT BETWEEN 2 AND 60 THEN RAISE EXCEPTION 'invalid_plan'; END IF;
  IF EXISTS (SELECT 1 FROM app.plans WHERE lower(name_ar) = lower(v_name) AND code IS DISTINCT FROM p_code) THEN
    RAISE EXCEPTION 'plan_name_taken';
  END IF;
  IF v_code IS NULL THEN
    v_code := 'p_' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10);
    INSERT INTO app.plans(code, name_ar, price_egp, duration_days, job_posts_limit, cv_limit, active, max_open_jobs, max_team_members,
                          monthly_applicants_limit, monthly_sms_limit, talent_pool_enabled, voice_interview_enabled, post_hire_enabled,
                          export_enabled, support_level, sort_order)
    VALUES (v_code, v_name, p_price, p_days, p_jobs, p_cvs, p_active, 100000, 5, 100000, 1000, true, true, true,
            false, 'messages', (SELECT coalesce(max(sort_order), 0) + 1 FROM app.plans));
  ELSE
    UPDATE app.plans
       SET name_ar = v_name, price_egp = p_price, duration_days = p_days, job_posts_limit = p_jobs, cv_limit = p_cvs, active = p_active,
           -- حد المدة هو اللي بيتحسب؛ الوظايف المفتوحة من مدة فاتت ماتاكلش من الباقة الجديدة
           max_open_jobs = CASE WHEN p_jobs IS NULL THEN max_open_jobs ELSE 100000 END
     WHERE code = v_code;
    IF NOT FOUND THEN RAISE EXCEPTION 'plan_not_found'; END IF;
  END IF;
  INSERT INTO app.audit_log(actor_kind, actor_id, action, entity_type, after)
  VALUES ('admin', adm, 'plan.save', 'plan', jsonb_build_object('code', v_code, 'name', v_name, 'price', p_price, 'days', p_days,
                                                                'jobs', p_jobs, 'cvs', p_cvs, 'active', p_active));
  RETURN v_code;
END $$;

-- الأدمن يحط الباقة لشركة: مدة جديدة تبدأ دلوقتي، والعدّ (وظايف وCVs) يبدأ من الأول.
CREATE FUNCTION app.assign_plan(p_company uuid, p_plan text) RETURNS timestamptz
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE adm uuid := app.require_admin(); d int; end_at timestamptz;
BEGIN
  SELECT duration_days INTO d FROM app.plans WHERE code = p_plan AND active;
  IF d IS NULL THEN RAISE EXCEPTION 'plan_not_found'; END IF;
  end_at := now() + make_interval(days => d);
  UPDATE app.company_subscriptions
     SET plan_code = p_plan, status = 'active', payment_method = 'manual', trial_ends_at = NULL, cancelled_at = NULL,
         current_period_start = now(), current_period_end = end_at
   WHERE company_id = p_company;
  IF NOT FOUND THEN RAISE EXCEPTION 'company_not_found'; END IF;
  INSERT INTO app.audit_log(actor_kind, actor_id, company_id, action, entity_type, entity_id, after)
  VALUES ('admin', adm, p_company, 'subscription.assign', 'company', p_company, jsonb_build_object('plan', p_plan, 'days', d));
  RETURN end_at;
END $$;

-- نفس قواعد النشر، وزيادة عليها حد إعلانات المدة.
CREATE OR REPLACE FUNCTION app.job_publish_rules() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE c app.companies; maxj int; posts int; since timestamptz; open_jobs int; t app.job_titles;
BEGIN
  IF NEW.job_title_id IS NOT NULL THEN
    SELECT * INTO t FROM app.job_titles WHERE id = NEW.job_title_id;
    IF t.category IS DISTINCT FROM NEW.category THEN RAISE EXCEPTION 'job_title_category_mismatch'; END IF;
  END IF;
  IF NEW.status = 'published' AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM 'published')
     AND app.ctx('actor_kind') IN ('staff','admin') THEN
    SELECT * INTO c FROM app.companies WHERE id = NEW.company_id;
    IF c.status <> 'active' THEN RAISE EXCEPTION 'company_not_verified'; END IF;                    -- T-V1
    IF NOT app.subscription_allows_activity(NEW.company_id) THEN RAISE EXCEPTION 'subscription_inactive'; END IF;
    SELECT p.max_open_jobs, p.job_posts_limit, s.current_period_start INTO maxj, posts, since
      FROM app.company_subscriptions s JOIN app.plans p ON p.code = s.plan_code WHERE s.company_id = NEW.company_id FOR UPDATE OF s;
    SELECT count(*) INTO open_jobs FROM app.jobs WHERE company_id = NEW.company_id AND status = 'published' AND id <> NEW.id;
    IF open_jobs >= maxj THEN RAISE EXCEPTION 'plan_open_jobs_limit'; END IF;
    -- وظيفة اتنشرت قبل كده في نفس المدة اتحسبت خلاص
    IF posts IS NOT NULL AND NOT coalesce(TG_OP = 'UPDATE' AND OLD.published_at >= since, false)
       AND (SELECT count(*) FROM app.jobs WHERE company_id = NEW.company_id AND published_at >= since AND id <> NEW.id) >= posts THEN
      RAISE EXCEPTION 'plan_job_posts_limit';
    END IF;
    IF NEW.job_title_id IS NULL AND EXISTS (SELECT 1 FROM app.job_titles WHERE category = NEW.category AND approved) THEN
      RAISE EXCEPTION 'job_title_required';                                                         -- S6 (للقطاعات اللي ليها قايمة معتمدة)
    END IF;
  END IF;
  RETURN NEW;
END $$;

REVOKE EXECUTE ON FUNCTION app.open_cv(uuid), app.save_plan(text, text, numeric, int, int, int, boolean), app.assign_plan(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.open_cv(uuid), app.save_plan(text, text, numeric, int, int, int, boolean), app.assign_plan(uuid, text) TO app_user;
