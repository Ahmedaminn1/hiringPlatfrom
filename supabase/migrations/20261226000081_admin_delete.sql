-- A senior admin removes a company or an applicant for good, from the admin lists.
--
-- This is not the applicant's own deletion request (app.execute_deletion), which empties the row and keeps the history.
-- Here the rows go. What hangs on them goes by cascade; the statements below are for what a cascade does not reach: foreign
-- keys that would refuse the delete, rows tied only by an id, and voice recordings, whose files no trigger queues.
-- The audit log keeps one line per deletion (ids and counts, no personal data) and stays append-only.

CREATE FUNCTION app.admin_delete_candidate(p_candidate uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE apps uuid[];
BEGIN
  IF NOT app.is_senior_admin() THEN RAISE EXCEPTION 'senior_admin_required'; END IF;
  PERFORM 1 FROM app.candidates WHERE id = p_candidate FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'candidate_not_found'; END IF;
  SELECT coalesce(array_agg(id), '{}') INTO apps FROM app.applications WHERE candidate_id = p_candidate;

  INSERT INTO app.storage_deletions(storage_key)
  SELECT v.audio_storage_key
    FROM app.voice_answers v JOIN app.voice_interviews i ON i.id = v.voice_interview_id
   WHERE i.application_id = ANY(apps) AND v.audio_storage_key IS NOT NULL
  ON CONFLICT DO NOTHING;

  -- allow-destructive: a senior admin deletes one applicant; the hire record holds their name and phone
  DELETE FROM app.employees WHERE candidate_id = p_candidate OR application_id = ANY(apps);
  -- allow-destructive: same deletion, what the applicant wrote in complaints
  DELETE FROM app.complaints WHERE from_kind = 'candidate' AND from_id = p_candidate;
  -- allow-destructive: same deletion, messages addressed to the applicant
  DELETE FROM app.notifications WHERE recipient_kind = 'candidate' AND recipient_id = p_candidate;
  -- allow-destructive: same deletion, their own deletion requests would otherwise refuse it
  DELETE FROM app.deletion_requests WHERE candidate_id = p_candidate;
  -- Applications go first: a voice interview holds the recording consent, which would otherwise go before it and refuse.
  -- allow-destructive: same deletion, the applicant's applications
  DELETE FROM app.applications WHERE candidate_id = p_candidate;
  -- allow-destructive: same deletion, the account itself; files and profile follow by cascade
  DELETE FROM app.candidates WHERE id = p_candidate;

  INSERT INTO app.audit_log(actor_kind, actor_id, action, entity_type, entity_id, after)
  VALUES ('admin', app.current_user_id(), 'candidate.delete', 'candidate', p_candidate,
          jsonb_build_object('applications', cardinality(apps)));
END $$;

CREATE FUNCTION app.admin_delete_company(p_company uuid, p_name text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE comp_name text; jobs_of uuid[]; staff_of uuid[]; n_apps int;
BEGIN
  IF NOT app.is_senior_admin() THEN RAISE EXCEPTION 'senior_admin_required'; END IF;
  SELECT name INTO comp_name FROM app.companies WHERE id = p_company FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'company_not_found'; END IF;
  -- The admin types the name, so that the wrong row cannot be removed by a slip.
  IF btrim(coalesce(p_name, '')) <> btrim(comp_name) THEN RAISE EXCEPTION 'company_name_mismatch'; END IF;
  SELECT coalesce(array_agg(id), '{}') INTO jobs_of FROM app.jobs WHERE company_id = p_company;
  SELECT coalesce(array_agg(id), '{}') INTO staff_of FROM app.staff_users WHERE company_id = p_company;
  SELECT count(*)::int INTO n_apps FROM app.applications WHERE company_id = p_company AND status <> 'draft';

  INSERT INTO app.storage_deletions(storage_key)
  SELECT audio_storage_key FROM app.voice_answers WHERE company_id = p_company AND audio_storage_key IS NOT NULL
  ON CONFLICT DO NOTHING;

  -- allow-destructive: a senior admin deletes one company; complaints about it or by its staff
  DELETE FROM app.complaints
   WHERE company_id = p_company OR job_id = ANY(jobs_of) OR (from_kind = 'staff' AND from_id = ANY(staff_of));
  -- allow-destructive: same deletion, messages about the company or to its staff
  DELETE FROM app.notifications WHERE company_id = p_company OR (recipient_kind = 'staff' AND recipient_id = ANY(staff_of));
  -- allow-destructive: same deletion, the request that became this company, with its contact details
  DELETE FROM app.company_leads WHERE company_id = p_company;
  -- allow-destructive: same deletion, apply retries that point at its jobs
  DELETE FROM app.application_idempotency WHERE job_id = ANY(jobs_of);
  -- Applications first, for the same reason as above (voice interviews and consents).
  -- allow-destructive: same deletion, the applications to this company
  DELETE FROM app.applications WHERE company_id = p_company;
  -- allow-destructive: same deletion, the company; staff, jobs and billing follow by cascade
  DELETE FROM app.companies WHERE id = p_company;

  INSERT INTO app.audit_log(actor_kind, actor_id, company_id, action, entity_type, entity_id, after)
  VALUES ('admin', app.current_user_id(), p_company, 'company.delete', 'company', p_company,
          jsonb_build_object('name', comp_name, 'jobs', cardinality(jobs_of), 'applications', n_apps, 'staff', cardinality(staff_of)));
END $$;

REVOKE EXECUTE ON FUNCTION app.admin_delete_candidate(uuid), app.admin_delete_company(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.admin_delete_candidate(uuid), app.admin_delete_company(uuid, text) TO app_user;
