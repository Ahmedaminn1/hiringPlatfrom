-- العرض يحمل مكان الشغل (المدينة ونظام الحضور)، والمرشح يقدر يبعت سؤال أو طلب تعديل على عرض لسه مفتوح.

ALTER TABLE app.offer_letters
  ADD COLUMN IF NOT EXISTS city text CHECK (city IS NULL OR length(city) BETWEEN 1 AND 80),
  ADD COLUMN IF NOT EXISTS workplace app.workplace_type;
GRANT SELECT (city, workplace) ON app.offer_letters TO app_user;
GRANT UPDATE (city, workplace) ON app.offer_letters TO app_user;

-- بعد الإرسال العرض مايتعدلش، ومكان الشغل جزء منه
CREATE OR REPLACE FUNCTION app.offer_edit_only_draft() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.status <> 'draft' AND current_user <> (SELECT pg_get_userbyid(relowner) FROM pg_class WHERE oid = 'app.offer_letters'::regclass)
     AND (NEW.title, NEW.start_date, NEW.salary_amount, NEW.salary_basis, NEW.commission_text, NEW.schedule_text,
          NEW.probation_months, NEW.manager_staff_id, NEW.benefits_text, NEW.targets_text, NEW.city, NEW.workplace)
         IS DISTINCT FROM (OLD.title, OLD.start_date, OLD.salary_amount, OLD.salary_basis, OLD.commission_text, OLD.schedule_text,
          OLD.probation_months, OLD.manager_staff_id, OLD.benefits_text, OLD.targets_text, OLD.city, OLD.workplace) THEN
    RAISE EXCEPTION 'offer_locked_after_send';
  END IF;
  RETURN NEW;
END $$;

-- عروض المرشح اللي داخل: بتضيف المدينة ونظام الحضور. الدالة بتتعمل من أول وجديد لأن الأعمدة اتغيرت.
DROP FUNCTION app.my_offers();
CREATE FUNCTION app.my_offers()
RETURNS TABLE (id uuid, application_id uuid, company_name text, title text, start_date date, salary_amount numeric,
               salary_basis app.salary_basis, commission_text text, schedule_text text, probation_months smallint,
               benefits_text text, expires_at timestamptz, sent_at timestamptz, status app.offer_status,
               city text, workplace app.workplace_type)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
SELECT o.id, o.application_id, co.name, o.title, o.start_date, o.salary_amount, o.salary_basis, o.commission_text,
       o.schedule_text, o.probation_months, o.benefits_text, o.expires_at, o.sent_at,
       CASE WHEN o.status = 'sent' AND o.expires_at <= now() THEN 'expired'::app.offer_status ELSE o.status END,
       o.city, o.workplace
FROM app.offer_letters o
JOIN app.applications a ON a.id = o.application_id
JOIN app.companies co ON co.id = o.company_id
WHERE a.candidate_id = app.current_candidate() AND o.status <> 'draft'
ORDER BY o.sent_at DESC NULLS LAST
LIMIT 20
$$;
REVOKE EXECUTE ON FUNCTION app.my_offers() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.my_offers() TO app_user;

-- أسئلة المرشح على العرض: الشركة بتقراها، والمرشح بيكتبها من الدالة بس
CREATE TABLE app.offer_questions (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  offer_id    uuid NOT NULL REFERENCES app.offer_letters(id) ON DELETE CASCADE,
  company_id  uuid NOT NULL REFERENCES app.companies(id) ON DELETE CASCADE,
  body        text NOT NULL CHECK (length(body) BETWEEN 3 AND 500),
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON app.offer_questions(offer_id);
ALTER TABLE app.offer_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.offer_questions FORCE ROW LEVEL SECURITY;
CREATE POLICY offer_questions_read ON app.offer_questions FOR SELECT
  USING (app.is_admin() OR company_id = app.current_company());
GRANT SELECT ON app.offer_questions TO app_user;                        -- الكتابة من الدالة بس

CREATE FUNCTION app.ask_my_offer(p_offer uuid, p_body text)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE o app.offer_letters; qid uuid; b text := btrim(coalesce(p_body, ''));
BEGIN
  IF app.current_candidate() IS NULL THEN RAISE EXCEPTION 'offer_not_found'; END IF;
  SELECT ol.* INTO o FROM app.offer_letters ol
    JOIN app.applications a ON a.id = ol.application_id
   WHERE ol.id = p_offer AND a.candidate_id = app.current_candidate();
  IF NOT FOUND THEN RAISE EXCEPTION 'offer_not_found'; END IF;
  IF o.status <> 'sent' OR o.expires_at <= now() THEN RAISE EXCEPTION 'offer_already_closed (%)', o.status; END IF;
  IF length(b) < 3 OR length(b) > 500 THEN RAISE EXCEPTION 'validation_failed'; END IF;
  INSERT INTO app.offer_questions(offer_id, company_id, body) VALUES (o.id, o.company_id, b) RETURNING id INTO qid;
  RETURN qid;
END $$;
REVOKE EXECUTE ON FUNCTION app.ask_my_offer(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.ask_my_offer(uuid, text) TO app_user;
