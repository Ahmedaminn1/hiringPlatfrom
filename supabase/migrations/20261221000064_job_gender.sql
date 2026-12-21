-- الشركة تحدد الوظيفة لمين: ذكور، إناث، أو الاتنين. بتتعرض على كارت الوظيفة وصفحتها، ومبتمنعش التقديم.
ALTER TABLE app.jobs ADD COLUMN gender_pref text NOT NULL DEFAULT 'any'
  CONSTRAINT jobs_gender_pref_check CHECK (gender_pref IN ('any', 'male', 'female'));

-- للزوار: النوع المطلوب للوظايف المعروضة (رقم الوظيفة والقيمة بس).
CREATE FUNCTION app.public_job_genders(p_ids uuid[]) RETURNS TABLE (job_id uuid, gender_pref text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
SELECT p.id, j.gender_pref
  FROM app.public_job_list() p
  JOIN app.jobs j ON j.id = p.id
 WHERE p.id = ANY (p_ids)
$$;

REVOKE EXECUTE ON FUNCTION app.public_job_genders(uuid[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.public_job_genders(uuid[]) TO app_user;
