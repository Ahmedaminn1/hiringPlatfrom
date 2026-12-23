-- The company sees the phone and email of everyone who applied to it, from the moment they apply (owner's decision;
-- before this they were meant to open from the shortlist on). Owner and recruiter only. Who took a candidate's contact is
-- logged and the candidate sees it in "who viewed my data": once a day per staff member, so reloading a list does not
-- bury that record. Withdrawn and deleted applicants give nothing back.
-- The plan's CV limit is applied by the caller: it asks only for applications whose CV the company may read.

CREATE FUNCTION app.company_applicant_contacts(p_applications uuid[])
RETURNS TABLE (application_id uuid, phone_e164 text, email citext)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
#variable_conflict use_column
BEGIN
  IF app.ctx('actor_kind') IS DISTINCT FROM 'staff'
     OR coalesce(app.current_staff_role() NOT IN ('company_owner','recruiter'), true) THEN
    RETURN;
  END IF;
  INSERT INTO app.audit_log(actor_kind, actor_id, company_id, action, entity_type, entity_id)
  SELECT DISTINCT 'staff', app.current_user_id(), a.company_id, 'contact.unlock', 'candidate', a.candidate_id
    FROM app.applications a JOIN app.candidates c ON c.id = a.candidate_id
   WHERE a.id = ANY(p_applications) AND a.company_id = app.current_company() AND a.status NOT IN ('draft','withdrawn')
     AND c.anonymized_at IS NULL
     AND NOT EXISTS (SELECT 1 FROM app.audit_log l
                      WHERE l.action = 'contact.unlock' AND l.entity_type = 'candidate' AND l.entity_id = a.candidate_id
                        AND l.actor_id = app.current_user_id() AND l.company_id = a.company_id AND l.at > now() - interval '1 day');
  RETURN QUERY
  SELECT a.id, c.phone_e164, c.email
    FROM app.applications a JOIN app.candidates c ON c.id = a.candidate_id
   WHERE a.id = ANY(p_applications) AND a.company_id = app.current_company() AND a.status NOT IN ('draft','withdrawn')
     AND c.anonymized_at IS NULL;
END $$;

REVOKE EXECUTE ON FUNCTION app.company_applicant_contacts(uuid[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.company_applicant_contacts(uuid[]) TO app_user;

-- The consent an applicant agrees to now says the company gets the phone and email too.
INSERT INTO app.consent_texts(purpose, version, body_ar)
VALUES ('application_processing', 'cv-v2',
        'بتقدّمك على الوظيفة دي هتشارك مع الشركة المعلنة بياناتك ورقم موبايلك وإيميلك وإجاباتك وسيرتك الذاتية (CV) وبيانات ملفك: الخبرة والمهارات والتعليم. الشركة بتستخدمهم لمراجعة ترشيحك للوظيفة دي والتواصل معاك بخصوصها بس. تقدر تسحب موافقتك في أي وقت من صفحة «خصوصيتي»، وفتح الشركة للـ CV وبيانات التواصل بيتسجّل وبتشوفه.')
ON CONFLICT (purpose, version) DO NOTHING;
