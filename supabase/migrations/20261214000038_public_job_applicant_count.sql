-- Expose only an aggregate for currently public jobs, without candidate details.
CREATE FUNCTION app.public_job_applicant_count(p_job uuid) RETURNS integer
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
  SELECT count(*)::integer FROM app.applications a
  WHERE a.job_id = p_job AND a.status NOT IN ('draft', 'withdrawn')
    AND EXISTS (SELECT 1 FROM app.public_job_list() j WHERE j.id = p_job)
$$;
REVOKE ALL ON FUNCTION app.public_job_applicant_count(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.public_job_applicant_count(uuid) TO app_user;
