-- Following up on a CV left on /cv: more stages than "contacted", an interview time, a stage in the admin's own words and a note.
-- Tests: supabase/tests/cv_leads_test.sql.

-- allow-destructive: widens a check, no data
ALTER TABLE app.cv_leads DROP CONSTRAINT cv_leads_status_check;
ALTER TABLE app.cv_leads
  ADD CONSTRAINT cv_leads_status_check CHECK (status IN
    ('new', 'contacted', 'suitable', 'interview', 'no_show', 'no_answer', 'hired', 'unsuitable', 'custom')),
  ADD COLUMN interview_at timestamptz,
  ADD COLUMN stage_label text CHECK (length(stage_label) BETWEEN 2 AND 60),
  ADD COLUMN note text CHECK (length(note) BETWEEN 1 AND 500),
  ADD CONSTRAINT cv_leads_interview_has_time CHECK (status <> 'interview' OR interview_at IS NOT NULL),
  ADD CONSTRAINT cv_leads_custom_has_label CHECK (status <> 'custom' OR stage_label IS NOT NULL);
GRANT SELECT (interview_at, stage_label, note), UPDATE (interview_at, stage_label, note) ON app.cv_leads TO app_user;

CREATE OR REPLACE FUNCTION app.cv_lead_save(
  p_name text, p_phone text, p_email text, p_category app.job_category, p_governorate text, p_experience text, p_salary int,
  p_message text, p_link text, p_key text, p_file_name text, p_consent_version text, p_category_other text
) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
  INSERT INTO app.cv_leads AS l (full_name, phone, email, category, category_other, governorate, experience, expected_salary,
                                 message, link, storage_key, file_name, consent_version)
  VALUES (btrim(p_name), p_phone, btrim(p_email), p_category, CASE WHEN p_category IS NULL THEN nullif(btrim(p_category_other), '') END,
          p_governorate, p_experience, p_salary, nullif(btrim(p_message), ''), nullif(btrim(p_link), ''), p_key,
          CASE WHEN p_key IS NOT NULL THEN p_file_name END, p_consent_version)
  ON CONFLICT (phone, email) DO UPDATE SET
    full_name = EXCLUDED.full_name,
    category = EXCLUDED.category,
    category_other = EXCLUDED.category_other,
    governorate = EXCLUDED.governorate,
    experience = EXCLUDED.experience,
    expected_salary = EXCLUDED.expected_salary,
    message = EXCLUDED.message,
    link = coalesce(EXCLUDED.link, l.link),
    storage_key = coalesce(EXCLUDED.storage_key, l.storage_key),
    file_name = CASE WHEN EXCLUDED.storage_key IS NULL THEN l.file_name ELSE EXCLUDED.file_name END,
    consent_version = EXCLUDED.consent_version,
    -- A booked interview that is still ahead stays booked; anything else comes back as new.
    status = CASE WHEN l.status = 'interview' AND l.interview_at > now() THEN l.status ELSE 'new' END,
    interview_at = CASE WHEN l.status = 'interview' AND l.interview_at > now() THEN l.interview_at END,
    stage_label = NULL,
    sent_at = now()
$$;

-- Who moved a person to which stage, and when: a row in the audit log for each change an admin makes. The note's words
-- are not copied there, since that log is never deleted and the person may ask for their details to be.
-- The team may share a sign-in, so the page asks for the name of who did it; the API sets it for this transaction.
CREATE FUNCTION app.cv_lead_log() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE who jsonb := jsonb_build_object('done_by', nullif(current_setting('app.done_by', true), ''));
BEGIN
  IF NOT app.is_admin() THEN RETURN NULL; END IF;
  IF (NEW.status, NEW.interview_at, NEW.stage_label) IS DISTINCT FROM (OLD.status, OLD.interview_at, OLD.stage_label) THEN
    INSERT INTO app.audit_log(actor_kind, actor_id, action, entity_type, entity_id, after)
    VALUES ('admin', app.require_admin(), 'cv_lead.stage', 'cv_lead', NEW.id,
            who || jsonb_build_object('status', NEW.status, 'interview_at', NEW.interview_at, 'stage_label', NEW.stage_label));
  END IF;
  IF NEW.note IS DISTINCT FROM OLD.note THEN
    INSERT INTO app.audit_log(actor_kind, actor_id, action, entity_type, entity_id, after)
    VALUES ('admin', app.require_admin(), 'cv_lead.note', 'cv_lead', NEW.id, who);
  END IF;
  RETURN NULL;
END $$;
REVOKE EXECUTE ON FUNCTION app.cv_lead_log() FROM PUBLIC;
CREATE TRIGGER trg_cv_lead_log AFTER UPDATE OF status, interview_at, stage_label, note ON app.cv_leads
  FOR EACH ROW EXECUTE FUNCTION app.cv_lead_log();
