-- Optional project-specific details; the job remains the source of publication and salary visibility.
CREATE TABLE app.freelance_project_details (
  job_id uuid PRIMARY KEY REFERENCES app.jobs(id) ON DELETE CASCADE,
  duration_days integer CHECK (duration_days BETWEEN 1 AND 3650),
  skills text[] NOT NULL DEFAULT '{}',
  CHECK (cardinality(skills) <= 12)
);
REVOKE ALL ON app.freelance_project_details FROM PUBLIC, app_user;

CREATE FUNCTION app.public_freelance_details(p_jobs uuid[])
RETURNS TABLE (job_id uuid, duration_days integer, skills text[])
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
  SELECT d.job_id, d.duration_days, d.skills
  FROM app.freelance_project_details d
  JOIN app.public_job_list() j ON j.id = d.job_id
  WHERE d.job_id = ANY(p_jobs) AND j.employment_type = 'freelance'
$$;
REVOKE ALL ON FUNCTION app.public_freelance_details(uuid[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.public_freelance_details(uuid[]) TO app_user;
