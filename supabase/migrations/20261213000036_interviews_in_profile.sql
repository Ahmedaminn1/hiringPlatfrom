-- المقابلة تظهر في ملف المرشح: يشوف المواعيد المقترحة ويختار أو يطلب تغيير أو يعتذر من حسابه.
-- نفس منطق لينك الـ SMS بالظبط (app.interview_link_act): الدالة بتجيب توكن العرض من المقابلة بتاعت المرشح اللي داخل وتنادي عليها.

CREATE OR REPLACE FUNCTION app.my_interviews() RETURNS SETOF jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
  SELECT jsonb_build_object(
           'id', i.id,
           'job_title', j.title,
           'company_name', c.name,
           'location', i.location,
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

CREATE OR REPLACE FUNCTION app.my_interview_act(p_interview uuid, p_action text, p_slot_index int DEFAULT NULL, p_text text DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE h bytea;
BEGIN
  IF app.current_candidate() IS NULL THEN RAISE EXCEPTION 'interview_not_found'; END IF;
  SELECT i.link_token_hash INTO h
    FROM app.interviews i JOIN app.applications a ON a.id = i.application_id
   WHERE i.id = p_interview AND a.candidate_id = app.current_candidate();
  IF h IS NULL THEN RAISE EXCEPTION 'interview_not_found'; END IF;
  PERFORM app.interview_link_act(h, p_action, p_slot_index, p_text);
END $$;

REVOKE EXECUTE ON FUNCTION app.my_interviews(), app.my_interview_act(uuid, text, int, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.my_interviews(), app.my_interview_act(uuid, text, int, text) TO app_user;

-- رد المرشح على «ماحضرتش المقابلة» من ملفه بدل لينك الـ SMS: نفس الدالة بتاعت اللينك.
CREATE OR REPLACE FUNCTION app.my_absences() RETURNS SETOF jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
  SELECT jsonb_build_object(
           'id', x.id,
           'job_title', j.title,
           'company_name', c.name,
           'interview_start', lower(i.scheduled_slot),
           'response_due_at', x.response_due_at,
           'answered', x.responded_at IS NOT NULL,
           'open', x.responded_at IS NULL AND x.closed_at IS NULL AND now() <= x.response_due_at)
    FROM app.interview_absences x
    JOIN app.interviews i ON i.id = x.interview_id
    JOIN app.applications a ON a.id = x.application_id
    JOIN app.jobs j ON j.id = a.job_id
    JOIN app.companies c ON c.id = x.company_id
   WHERE x.candidate_id = app.current_candidate()
   ORDER BY x.marked_at DESC
   LIMIT 10
$$;

CREATE OR REPLACE FUNCTION app.my_absence_respond(p_absence uuid, p_response text, p_note text DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE h bytea;
BEGIN
  IF app.current_candidate() IS NULL THEN RAISE EXCEPTION 'link_invalid'; END IF;
  SELECT reply_token_hash INTO h FROM app.interview_absences WHERE id = p_absence AND candidate_id = app.current_candidate();
  IF h IS NULL THEN RAISE EXCEPTION 'link_invalid'; END IF;
  PERFORM app.respond_to_absence(h, p_response, p_note);
END $$;

REVOKE EXECUTE ON FUNCTION app.my_absences(), app.my_absence_respond(uuid, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.my_absences(), app.my_absence_respond(uuid, text, text) TO app_user;
