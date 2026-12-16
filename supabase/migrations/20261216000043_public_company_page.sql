-- صفحة الشركة العامة: بتتفتح من وظيفة معروضة، فرقم الشركة مش بيظهر لأي زائر.
-- وظيفة سرية = مفيش صفحة شركة (اسم الشركة مخفي أصلًا).
CREATE FUNCTION app.public_company_profile(p_job uuid)
RETURNS TABLE (company_name text, industry text, verified boolean, avg_response_days numeric, open_jobs int)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
SELECT c.name, c.industry, c.verification = 'verified', c.avg_response_days,
       (SELECT count(*)::int FROM app.public_job_list() q JOIN app.jobs qj ON qj.id = q.id
         WHERE qj.company_id = c.id AND NOT q.confidential)
  FROM app.public_job_list() p
  JOIN app.jobs j ON j.id = p.id
  JOIN app.companies c ON c.id = j.company_id
 WHERE p.id = p_job AND NOT p.confidential
$$;

-- رقم الوظايف المفتوحة للشركة نفسها (من غير السرية)، الأحدث الأول.
CREATE FUNCTION app.public_company_jobs(p_job uuid) RETURNS TABLE (job_id uuid)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
SELECT q.id
  FROM app.public_job_list() p
  JOIN app.jobs j ON j.id = p.id
  JOIN app.jobs qj ON qj.company_id = j.company_id
  JOIN app.public_job_list() q ON q.id = qj.id AND NOT q.confidential
 WHERE p.id = p_job AND NOT p.confidential
 ORDER BY q.published_at DESC, q.id DESC
 LIMIT 20
$$;

REVOKE EXECUTE ON FUNCTION app.public_company_profile(uuid), app.public_company_jobs(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.public_company_profile(uuid), app.public_company_jobs(uuid) TO app_user;
