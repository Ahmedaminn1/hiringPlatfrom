-- الشركة تحدد مواعيد المقابلة براحتها: الميعاد الواحد لحد 24 ساعة (كان 4). باقي القواعد زي ما هي: مواعيد جاية، النهاية بعد البداية، من 1 لـ 6 مواعيد من غير تكرار، ومكان مطلوب.

CREATE OR REPLACE FUNCTION app.propose_interview(p_application uuid, p_slots tstzrange[], p_location text, p_confirm_deadline timestamptz,
                                      p_token_hash bytea)
RETURNS TABLE (interview_id uuid, notification_id uuid, phone_e164 text, link_expires_at timestamptz)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE a app.applications; s tstzrange; iid uuid; nid uuid; exp timestamptz;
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
  IF p_location IS NULL OR length(btrim(p_location)) = 0 OR length(p_location) > 300 THEN RAISE EXCEPTION 'invalid_location'; END IF;
  IF p_confirm_deadline IS NOT NULL AND (p_confirm_deadline <= now() OR p_confirm_deadline > (SELECT min(lower(x)) FROM unnest(p_slots) x)) THEN
    RAISE EXCEPTION 'invalid_confirm_deadline';
  END IF;
  IF p_token_hash IS NULL OR length(p_token_hash) <> 32 THEN RAISE EXCEPTION 'invalid_token'; END IF;
  exp := (SELECT max(upper(x)) FROM unnest(p_slots) x) + interval '1 day';

  INSERT INTO app.interviews(application_id, company_id, proposed_slots, location, status, confirm_deadline, link_token_hash,
                             link_expires_at, created_by)
  VALUES (a.id, a.company_id, p_slots, btrim(p_location), 'proposed', p_confirm_deadline, p_token_hash, exp, app.current_user_id())
  RETURNING id INTO iid;
  INSERT INTO app.notifications(recipient_kind, recipient_id, company_id, channel, template)
  VALUES ('candidate', a.candidate_id, a.company_id, 'sms', 'interview_invitation') RETURNING id INTO nid;
  INSERT INTO app.audit_log(actor_kind, actor_id, company_id, action, entity_type, entity_id)
  VALUES ('staff', app.current_user_id(), a.company_id, 'interview.propose', 'interview', iid);
  RETURN QUERY SELECT iid, nid, c.phone_e164, exp FROM app.candidates c WHERE c.id = a.candidate_id AND c.anonymized_at IS NULL;
END $$;
