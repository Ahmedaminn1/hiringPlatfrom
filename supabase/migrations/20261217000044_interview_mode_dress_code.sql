-- المقابلة: أونلاين (منصة + لينك) أو أوفلاين (من مقر الشركة)، وشرط اللبس. الشركة هي اللي بتحددهم لكل مقابلة.
-- المقابلات القديمة تفضل أوفلاين من غير شرط لبس.
ALTER TABLE app.interviews
  ADD COLUMN mode         text NOT NULL DEFAULT 'offline' CHECK (mode IN ('online','offline')),
  ADD COLUMN platform     text CHECK (platform IN ('zoom','teams','google_meet','other')),
  ADD COLUMN meeting_link text CHECK (meeting_link IS NULL OR (meeting_link ~ '^https://[^[:space:]]+$' AND length(meeting_link) <= 500)),
  ADD COLUMN dress_code   text CHECK (dress_code IN ('formal','semi_formal','casual')),
  ADD CONSTRAINT interviews_online_needs_link CHECK (mode = 'offline' OR (platform IS NOT NULL AND meeting_link IS NOT NULL));

DROP FUNCTION app.propose_interview(uuid, tstzrange[], text, timestamptz, bytea);
CREATE FUNCTION app.propose_interview(p_application uuid, p_slots tstzrange[], p_location text, p_confirm_deadline timestamptz,
                                      p_token_hash bytea, p_mode text DEFAULT 'offline', p_platform text DEFAULT NULL,
                                      p_meeting_link text DEFAULT NULL, p_dress_code text DEFAULT NULL)
RETURNS TABLE (interview_id uuid, notification_id uuid, phone_e164 text, link_expires_at timestamptz)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE a app.applications; s tstzrange; iid uuid; nid uuid; exp timestamptz; loc text;
BEGIN
  IF app.ctx('actor_kind') IS DISTINCT FROM 'staff' OR coalesce(app.current_staff_role() NOT IN ('company_owner','recruiter'), true) THEN
    RAISE EXCEPTION 'forbidden';
  END IF;
  SELECT * INTO a FROM app.applications WHERE id = p_application AND company_id = app.current_company() FOR UPDATE;
  IF a.id IS NULL OR a.status = 'draft' THEN RAISE EXCEPTION 'application_not_found'; END IF;
  IF a.status NOT IN ('shortlisted','interview_scheduled') THEN RAISE EXCEPTION 'interview_needs_shortlist'; END IF;
  IF EXISTS (SELECT 1 FROM app.interviews i WHERE i.application_id = a.id AND i.status IN ('proposed','confirmed','reschedule_requested')) THEN
    RAISE EXCEPTION 'interview_already_active';
  END IF;
  IF p_slots IS NULL OR cardinality(p_slots) NOT BETWEEN 1 AND 6 THEN RAISE EXCEPTION 'invalid_slots'; END IF;
  FOREACH s IN ARRAY p_slots LOOP
    IF s IS NULL OR isempty(s) OR lower(s) IS NULL OR upper(s) IS NULL OR lower(s) <= now()
       OR upper(s) - lower(s) > interval '24 hours' THEN
      RAISE EXCEPTION 'invalid_slots';
    END IF;
  END LOOP;
  IF (SELECT count(DISTINCT x) FROM unnest(p_slots) x) <> cardinality(p_slots) THEN RAISE EXCEPTION 'invalid_slots'; END IF;
  IF p_mode NOT IN ('online','offline') THEN RAISE EXCEPTION 'invalid_mode'; END IF;
  IF p_dress_code IS NOT NULL AND p_dress_code NOT IN ('formal','semi_formal','casual') THEN RAISE EXCEPTION 'invalid_dress_code'; END IF;
  IF p_mode = 'online' THEN
    IF p_platform IS NULL OR p_platform NOT IN ('zoom','teams','google_meet','other') THEN RAISE EXCEPTION 'invalid_platform'; END IF;
    IF p_meeting_link IS NULL OR p_meeting_link !~ '^https://[^[:space:]]+$' OR length(p_meeting_link) > 500 THEN RAISE EXCEPTION 'invalid_meeting_link'; END IF;
    loc := coalesce(nullif(btrim(p_location), ''), 'أونلاين');
  ELSE
    IF p_location IS NULL OR length(btrim(p_location)) = 0 THEN RAISE EXCEPTION 'invalid_location'; END IF;
    loc := btrim(p_location);
    p_platform := NULL; p_meeting_link := NULL;
  END IF;
  IF length(loc) > 300 THEN RAISE EXCEPTION 'invalid_location'; END IF;
  IF p_confirm_deadline IS NOT NULL AND (p_confirm_deadline <= now() OR p_confirm_deadline > (SELECT min(lower(x)) FROM unnest(p_slots) x)) THEN
    RAISE EXCEPTION 'invalid_confirm_deadline';
  END IF;
  IF p_token_hash IS NULL OR length(p_token_hash) <> 32 THEN RAISE EXCEPTION 'invalid_token'; END IF;
  exp := (SELECT max(upper(x)) FROM unnest(p_slots) x) + interval '1 day';

  INSERT INTO app.interviews(application_id, company_id, proposed_slots, location, status, confirm_deadline, link_token_hash,
                             link_expires_at, created_by, mode, platform, meeting_link, dress_code)
  VALUES (a.id, a.company_id, p_slots, loc, 'proposed', p_confirm_deadline, p_token_hash, exp, app.current_user_id(),
          p_mode, p_platform, p_meeting_link, p_dress_code)
  RETURNING id INTO iid;
  INSERT INTO app.notifications(recipient_kind, recipient_id, company_id, channel, template)
  VALUES ('candidate', a.candidate_id, a.company_id, 'sms', 'interview_invitation') RETURNING id INTO nid;
  INSERT INTO app.audit_log(actor_kind, actor_id, company_id, action, entity_type, entity_id)
  VALUES ('staff', app.current_user_id(), a.company_id, 'interview.propose', 'interview', iid);
  RETURN QUERY SELECT iid, nid, c.phone_e164, exp FROM app.candidates c WHERE c.id = a.candidate_id AND c.anonymized_at IS NULL;
END $$;

REVOKE EXECUTE ON FUNCTION app.propose_interview(uuid, tstzrange[], text, timestamptz, bytea, text, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.propose_interview(uuid, tstzrange[], text, timestamptz, bytea, text, text, text, text) TO app_user;

-- اللينك والملف الشخصي بيعرضوا نوع المقابلة واللينك وشرط اللبس
CREATE OR REPLACE FUNCTION app.interview_for_link(p_token_hash bytea) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
  SELECT jsonb_build_object(
           'job_title', j.title,
           'company_name', c.name,
           'location', i.location,
           'mode', i.mode,
           'platform', i.platform,
           'meeting_link', i.meeting_link,
           'dress_code', i.dress_code,
           'status', i.status,
           'slots', (SELECT jsonb_agg(jsonb_build_object('start', lower(x), 'end', upper(x)) ORDER BY o) FROM unnest(i.proposed_slots) WITH ORDINALITY u(x, o)),
           'scheduled', CASE WHEN i.scheduled_slot IS NULL THEN NULL
                             ELSE jsonb_build_object('start', lower(i.scheduled_slot), 'end', upper(i.scheduled_slot)) END,
           'confirm_deadline', i.confirm_deadline,
           'can_apologize', i.status = 'confirmed'
                            AND now() <= lower(i.scheduled_slot) - make_interval(hours => app.setting_int('interview_apology_cutoff_hours', 2)))
    FROM app.interviews i JOIN app.applications a ON a.id = i.application_id JOIN app.jobs j ON j.id = a.job_id
    JOIN app.companies c ON c.id = i.company_id
   WHERE i.link_token_hash = p_token_hash AND i.link_expires_at > now()
$$;

CREATE OR REPLACE FUNCTION app.my_interviews() RETURNS SETOF jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
  SELECT jsonb_build_object(
           'id', i.id,
           'job_title', j.title,
           'company_name', c.name,
           'location', i.location,
           'mode', i.mode,
           'platform', i.platform,
           'meeting_link', i.meeting_link,
           'dress_code', i.dress_code,
           'status', i.status,
           'slots', (SELECT jsonb_agg(jsonb_build_object('start', lower(x), 'end', upper(x)) ORDER BY o) FROM unnest(i.proposed_slots) WITH ORDINALITY u(x, o)),
           'scheduled', CASE WHEN i.scheduled_slot IS NULL THEN NULL
                             ELSE jsonb_build_object('start', lower(i.scheduled_slot), 'end', upper(i.scheduled_slot)) END,
           'confirm_deadline', i.confirm_deadline,
           'can_apologize', i.status = 'confirmed'
                            AND now() <= lower(i.scheduled_slot) - make_interval(hours => app.setting_int('interview_apology_cutoff_hours', 2)),
           'open', i.link_expires_at > now())
    FROM app.interviews i
    JOIN app.applications a ON a.id = i.application_id
    JOIN app.jobs j ON j.id = a.job_id
    JOIN app.companies c ON c.id = i.company_id
   WHERE a.candidate_id = app.current_candidate()
   ORDER BY i.created_at DESC
   LIMIT 20
$$;
