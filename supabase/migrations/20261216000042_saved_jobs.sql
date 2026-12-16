-- الوظايف المحفوظة: المرشح يحفظ وظيفة ويرجعلها بعدين. الجدول مفيهوش صلاحية مباشرة: الدوال بس، ومرتبطة بالمرشح اللي داخل.
CREATE TABLE app.saved_jobs (
  candidate_id uuid NOT NULL REFERENCES app.candidates(id) ON DELETE CASCADE,
  job_id       uuid NOT NULL REFERENCES app.jobs(id) ON DELETE CASCADE,
  created_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (candidate_id, job_id)
);
ALTER TABLE app.saved_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.saved_jobs FORCE ROW LEVEL SECURITY;
REVOKE ALL ON app.saved_jobs FROM PUBLIC, app_user;

-- حفظ وظيفة معروضة. 100 وظيفة على الأكتر لكل مرشح.
CREATE FUNCTION app.save_job(p_job uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE cid uuid := app.current_candidate();
BEGIN
  IF cid IS NULL OR app.ctx('actor_kind') IS DISTINCT FROM 'candidate' THEN RAISE EXCEPTION 'forbidden'; END IF;
  IF NOT EXISTS (SELECT 1 FROM app.public_job_list() p WHERE p.id = p_job) THEN RAISE EXCEPTION 'job_not_found'; END IF;
  IF (SELECT count(*) FROM app.saved_jobs WHERE candidate_id = cid) >= 100
     AND NOT EXISTS (SELECT 1 FROM app.saved_jobs WHERE candidate_id = cid AND job_id = p_job) THEN
    RAISE EXCEPTION 'too_many_saved_jobs';
  END IF;
  INSERT INTO app.saved_jobs(candidate_id, job_id) VALUES (cid, p_job) ON CONFLICT DO NOTHING;
END $$;

CREATE FUNCTION app.unsave_job(p_job uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE cid uuid := app.current_candidate();
BEGIN
  IF cid IS NULL OR app.ctx('actor_kind') IS DISTINCT FROM 'candidate' THEN RAISE EXCEPTION 'forbidden'; END IF;
  -- allow-destructive: the candidate's own saved-job row
  DELETE FROM app.saved_jobs WHERE candidate_id = cid AND job_id = p_job;
END $$;

-- وظايفي المحفوظة، الأحدث الأول. الوظيفة اللي اتقفلت أو انتهت بتفضل ظاهرة بعلامة (listed = false) ومن غير اسم الشركة.
CREATE FUNCTION app.my_saved_jobs()
RETURNS TABLE (job_id uuid, slug text, title text, company_name text, city text, employment_type text, expires_at timestamptz,
               saved_at timestamptz, listed boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
SELECT j.id, j.slug, j.title,
       CASE WHEN p.id IS NOT NULL THEN p.company_name END,
       j.city, j.employment_type::text, j.expires_at, s.created_at, p.id IS NOT NULL
  FROM app.saved_jobs s
  JOIN app.jobs j ON j.id = s.job_id
  LEFT JOIN app.public_job_list() p ON p.id = j.id
 WHERE app.ctx('actor_kind') = 'candidate' AND s.candidate_id = app.current_candidate()
 ORDER BY s.created_at DESC, j.id
$$;

-- أي من الوظايف دي محفوظة عندي (علشان زرار الحفظ يبان مفعّل).
CREATE FUNCTION app.my_saved_job_ids(p_ids uuid[]) RETURNS TABLE (job_id uuid)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
SELECT s.job_id FROM app.saved_jobs s
 WHERE app.ctx('actor_kind') = 'candidate' AND s.candidate_id = app.current_candidate() AND s.job_id = ANY (p_ids)
$$;

REVOKE EXECUTE ON FUNCTION app.save_job(uuid), app.unsave_job(uuid), app.my_saved_jobs(), app.my_saved_job_ids(uuid[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.save_job(uuid), app.unsave_job(uuid), app.my_saved_jobs(), app.my_saved_job_ids(uuid[]) TO app_user;
