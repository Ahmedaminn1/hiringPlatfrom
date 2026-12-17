-- كام واحد قدّم على كل وظيفة منشورة: رقم بس لأي زائر، من غير أي اسم أو بيانات.
-- بتحسب الطلبات اللي اتبعتت فعلًا (مش المسودة)، ولوظايف app.public_job_list() بس.
CREATE OR REPLACE FUNCTION app.public_job_applicant_counts(p_ids uuid[])
RETURNS TABLE (job_id uuid, applicants int)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
SELECT p.id, (SELECT count(*)::int FROM app.applications a WHERE a.job_id = p.id AND a.status <> 'draft')
FROM app.public_job_list() p
WHERE p.id = ANY (p_ids)
$$;

GRANT EXECUTE ON FUNCTION app.public_job_applicant_counts(uuid[]) TO app_user;
