-- العرض يظهر في ملف المرشح (من غير رسالة): المرشح بيشوف عروضه ويقبل أو يعتذر من حسابه.
-- نفس منطق الرد بتاع اللينك، بس بالرقم بدل التوكن، وبعد التأكد إن العرض بتاع المرشح اللي داخل.

CREATE OR REPLACE FUNCTION app.respond_offer_id(p_offer uuid, p_accept boolean, p_decline_reason text DEFAULT NULL)
RETURNS uuid   -- employee_id لو قبول، NULL لو اعتذار
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE o app.offer_letters; a app.applications; c app.candidates; d_id uuid; e_id uuid; dn int;
BEGIN
  SELECT * INTO o FROM app.offer_letters WHERE id = p_offer FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'offer_link_invalid'; END IF;
  IF o.status <> 'sent' THEN RAISE EXCEPTION 'offer_already_closed (%)', o.status; END IF;
  IF o.expires_at <= now() THEN
    UPDATE app.offer_letters SET status = 'expired' WHERE id = o.id;
    RETURN NULL;   -- منتهي: الشركة تقدر تبعت عرض جديد
  END IF;
  SELECT * INTO a FROM app.applications WHERE id = o.application_id FOR UPDATE;
  SELECT * INTO c FROM app.candidates WHERE id = a.candidate_id;

  IF NOT p_accept THEN
    UPDATE app.offer_letters SET status = 'declined', responded_at = now(), decline_reason = p_decline_reason WHERE id = o.id;
    INSERT INTO app.decisions(application_id, company_id, decision, reason_code, decided_by)
    VALUES (a.id, a.company_id, 'offer_declined', p_decline_reason, a.candidate_id);
    UPDATE app.applications SET status = 'offer_declined', final_response_at = coalesce(final_response_at, now()) WHERE id = a.id;
    INSERT INTO app.application_status_history(application_id, company_id, from_status, to_status, changed_by_kind, changed_by)
    VALUES (a.id, a.company_id, a.status, 'offer_declined', 'candidate', a.candidate_id);
    RETURN NULL;
  END IF;

  UPDATE app.offer_letters SET status = 'accepted', responded_at = now() WHERE id = o.id;
  INSERT INTO app.decisions(application_id, company_id, decision, decided_by, start_date, targets_agreed)
  VALUES (a.id, a.company_id, 'hired', o.created_by, o.start_date, o.targets_text)
  RETURNING id INTO d_id;
  INSERT INTO app.hire_outcomes(decision_id, company_id, due_at) VALUES (d_id, a.company_id, o.start_date + 90);
  UPDATE app.applications SET status = 'hired', final_response_at = coalesce(final_response_at, now()) WHERE id = a.id;
  INSERT INTO app.application_status_history(application_id, company_id, from_status, to_status, changed_by_kind, changed_by)
  VALUES (a.id, a.company_id, a.status, 'hired', 'candidate', a.candidate_id);

  INSERT INTO app.employees(company_id, source, application_id, decision_id, offer_id, candidate_id, full_name, phone_e164,
                            job_title, manager_staff_id, start_date, probation_months, targets_text)
  VALUES (a.company_id, 'platform', a.id, d_id, o.id, c.id, c.full_name, c.phone_e164,
          o.title, o.manager_staff_id, o.start_date, o.probation_months, o.targets_text)
  RETURNING id INTO e_id;

  PERFORM app.create_onboarding(e_id);
  RETURN e_id;
END $$;

-- رد اللينك (SMS/واتساب) بيدوّر على العرض بالتوكن وبعدين يستخدم نفس الدالة.
CREATE OR REPLACE FUNCTION app.respond_offer(p_token text, p_accept boolean, p_decline_reason text DEFAULT NULL)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE oid uuid;
BEGIN
  SELECT id INTO oid FROM app.offer_letters WHERE token_hash = digest(p_token, 'sha256');
  IF oid IS NULL THEN RAISE EXCEPTION 'offer_link_invalid'; END IF;
  RETURN app.respond_offer_id(oid, p_accept, p_decline_reason);
END $$;

-- عروض المرشح اللي داخل: اللي اتبعتت أو اتردّ عليها، مش المسودات.
CREATE OR REPLACE FUNCTION app.my_offers()
RETURNS TABLE (id uuid, application_id uuid, company_name text, title text, start_date date, salary_amount numeric,
               salary_basis app.salary_basis, commission_text text, schedule_text text, probation_months smallint,
               benefits_text text, expires_at timestamptz, sent_at timestamptz, status app.offer_status)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
SELECT o.id, o.application_id, co.name, o.title, o.start_date, o.salary_amount, o.salary_basis, o.commission_text,
       o.schedule_text, o.probation_months, o.benefits_text, o.expires_at, o.sent_at,
       CASE WHEN o.status = 'sent' AND o.expires_at <= now() THEN 'expired'::app.offer_status ELSE o.status END
FROM app.offer_letters o
JOIN app.applications a ON a.id = o.application_id
JOIN app.companies co ON co.id = o.company_id
WHERE a.candidate_id = app.current_candidate() AND o.status <> 'draft'
ORDER BY o.sent_at DESC NULLS LAST
LIMIT 20
$$;

CREATE OR REPLACE FUNCTION app.respond_my_offer(p_offer uuid, p_accept boolean, p_decline_reason text DEFAULT NULL)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
BEGIN
  IF app.current_candidate() IS NULL
     OR NOT EXISTS (SELECT 1 FROM app.offer_letters o JOIN app.applications a ON a.id = o.application_id
                     WHERE o.id = p_offer AND a.candidate_id = app.current_candidate()) THEN
    RAISE EXCEPTION 'offer_not_found';
  END IF;
  RETURN app.respond_offer_id(p_offer, p_accept, p_decline_reason);
END $$;

REVOKE EXECUTE ON FUNCTION app.respond_offer_id(uuid, boolean, text) FROM PUBLIC, app_user;
REVOKE EXECUTE ON FUNCTION app.my_offers(), app.respond_my_offer(uuid, boolean, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.my_offers(), app.respond_my_offer(uuid, boolean, text) TO app_user;
