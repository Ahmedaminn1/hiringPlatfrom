-- The CV page (/cv): anyone leaves a CV and a few details with no account, and the platform's team reads them.
-- Tests: supabase/tests/cv_leads_test.sql.
--
-- These people are not candidates. The phone is typed and never checked, so it opens no account and is matched to none.
--  * A row is written only by app.cv_lead_save and read only by admins. A company reaches nothing here.
--  * One row per phone and email: sending again updates it, and the file it replaces leaves the bucket (the queue of 031).
--  * The key of the file is not a readable column. app.cv_lead_open answers it to an admin and logs who opened it.
--  * app.cv_lead_try counts attempts before anything is stored, so one phone or one address cannot fill the bucket.
--
-- consent_version names the sentence that was ticked. cv-form-v1:
--   أوافق إن وظفني تحتفظ ببياناتي وملف الـ CV، وتكلمني لما تلاقي شغل يناسبني دلوقتي أو بعدين.

CREATE TABLE app.cv_leads (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name       text NOT NULL CHECK (length(btrim(full_name)) BETWEEN 2 AND 120),
  phone           text NOT NULL CHECK (phone ~ '^\+[1-9][0-9]{7,14}$'),
  email           citext NOT NULL CHECK (length(email::text) BETWEEN 5 AND 254),
  category        app.job_category,   -- null: a field that is not in the list
  governorate     text NOT NULL CHECK (governorate IN (
    'القاهرة', 'الجيزة', 'الإسكندرية', 'القليوبية', 'الشرقية', 'الدقهلية', 'الغربية', 'المنوفية', 'البحيرة', 'كفر الشيخ',
    'دمياط', 'بورسعيد', 'الإسماعيلية', 'السويس', 'شمال سيناء', 'جنوب سيناء', 'الفيوم', 'بني سويف', 'المنيا', 'أسيوط',
    'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر', 'الوادي الجديد', 'مطروح')),
  experience      text CHECK (experience IN ('student', '0-2', '3-5', '6+')),
  expected_salary integer CHECK (expected_salary BETWEEN 1 AND 1000000),
  message         text CHECK (length(message) <= 2000),
  link            text CHECK (link ~ '^https?://' AND length(link) <= 300),
  storage_key     text CHECK (storage_key ~ '^cv-leads/[0-9a-f-]{36}\.(pdf|doc|docx|jpg|png)$'),
  file_name       text CHECK (length(file_name) <= 120),
  has_cv          boolean NOT NULL GENERATED ALWAYS AS (storage_key IS NOT NULL) STORED,
  status          text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'unsuitable')),
  consent_version text NOT NULL CHECK (consent_version ~ '^cv-form-v[0-9]{1,3}$'),
  created_at      timestamptz NOT NULL DEFAULT now(),
  sent_at         timestamptz NOT NULL DEFAULT now(),   -- the last time it was sent, with the consent of that time
  UNIQUE (phone, email),
  CHECK (storage_key IS NOT NULL OR link IS NOT NULL)
);
CREATE INDEX ON app.cv_leads (sent_at DESC, id DESC);
ALTER TABLE app.cv_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.cv_leads FORCE ROW LEVEL SECURITY;
CREATE POLICY cv_leads_admin_read ON app.cv_leads FOR SELECT USING (app.is_admin());
CREATE POLICY cv_leads_admin_status ON app.cv_leads FOR UPDATE USING (app.is_admin()) WITH CHECK (app.is_admin());
GRANT SELECT (id, full_name, phone, email, category, governorate, experience, expected_salary, message, link, file_name, has_cv,
              status, consent_version, created_at, sent_at), UPDATE (status) ON app.cv_leads TO app_user;

CREATE TRIGGER trg_cv_lead_file_gone AFTER UPDATE OF storage_key OR DELETE ON app.cv_leads
  FOR EACH ROW EXECUTE FUNCTION app.queue_storage_deletion();

-- Attempts, as keyed hashes of the phone and of the visitor's address: neither can be read back. Kept for a day.
CREATE TABLE app.cv_lead_tries (
  who text NOT NULL CHECK (who ~ '^(phone|ip):[0-9a-f]{64}$'),
  at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON app.cv_lead_tries (who, at);
ALTER TABLE app.cv_lead_tries ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.cv_lead_tries FORCE ROW LEVEL SECURITY;
REVOKE ALL ON app.cv_lead_tries FROM PUBLIC, app_user;   -- no policy, no grant: only the function below

-- 5 a day for one phone. 40 an hour for one address: mobile networks put many people behind the same one.
CREATE FUNCTION app.cv_lead_try(p_phone_hash text, p_ip_hash text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
BEGIN
  -- allow-destructive: counters past the longest window below
  DELETE FROM app.cv_lead_tries WHERE at < now() - interval '1 day';
  PERFORM pg_advisory_xact_lock(hashtextextended('cv_lead:' || p_phone_hash, 0));
  IF (SELECT count(*) FROM app.cv_lead_tries WHERE who = 'phone:' || p_phone_hash) >= 5
     OR (SELECT count(*) FROM app.cv_lead_tries WHERE who = 'ip:' || p_ip_hash AND at > now() - interval '1 hour') >= 40 THEN
    RAISE EXCEPTION 'too_many_requests';
  END IF;
  INSERT INTO app.cv_lead_tries(who) VALUES ('phone:' || p_phone_hash), ('ip:' || p_ip_hash);
END $$;

-- A second time replaces the details, and brings the person back as new. A file or a link that was not sent again stays.
CREATE FUNCTION app.cv_lead_save(
  p_name text, p_phone text, p_email text, p_category app.job_category, p_governorate text, p_experience text, p_salary int,
  p_message text, p_link text, p_key text, p_file_name text, p_consent_version text
) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
  INSERT INTO app.cv_leads AS l (full_name, phone, email, category, governorate, experience, expected_salary, message, link,
                                 storage_key, file_name, consent_version)
  VALUES (btrim(p_name), p_phone, btrim(p_email), p_category, p_governorate, p_experience, p_salary, nullif(btrim(p_message), ''),
          nullif(btrim(p_link), ''), p_key, CASE WHEN p_key IS NOT NULL THEN p_file_name END, p_consent_version)
  ON CONFLICT (phone, email) DO UPDATE SET
    full_name = EXCLUDED.full_name,
    category = EXCLUDED.category,
    governorate = EXCLUDED.governorate,
    experience = EXCLUDED.experience,
    expected_salary = EXCLUDED.expected_salary,
    message = EXCLUDED.message,
    link = coalesce(EXCLUDED.link, l.link),
    storage_key = coalesce(EXCLUDED.storage_key, l.storage_key),
    file_name = CASE WHEN EXCLUDED.storage_key IS NULL THEN l.file_name ELSE EXCLUDED.file_name END,
    consent_version = EXCLUDED.consent_version,
    status = 'new',
    sent_at = now()
$$;

CREATE FUNCTION app.cv_lead_open(p_id uuid) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE adm uuid := app.require_admin(); k text;
BEGIN
  SELECT storage_key INTO k FROM app.cv_leads WHERE id = p_id;
  IF k IS NULL THEN RAISE EXCEPTION 'document_not_found'; END IF;
  INSERT INTO app.audit_log(actor_kind, actor_id, action, entity_type, entity_id) VALUES ('admin', adm, 'cv_lead.open', 'cv_lead', p_id);
  RETURN k;
END $$;

-- They have no account to ask from, so an admin deletes for them. The trigger above queues the file.
CREATE FUNCTION app.cv_lead_delete(p_id uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE adm uuid := app.require_admin();
BEGIN
  -- allow-destructive: one person's details, at their request
  DELETE FROM app.cv_leads WHERE id = p_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'cv_lead_not_found'; END IF;
  INSERT INTO app.audit_log(actor_kind, actor_id, action, entity_type, entity_id) VALUES ('admin', adm, 'cv_lead.delete', 'cv_lead', p_id);
END $$;

REVOKE EXECUTE ON FUNCTION app.cv_lead_try(text, text),
  app.cv_lead_save(text, text, text, app.job_category, text, text, int, text, text, text, text, text),
  app.cv_lead_open(uuid), app.cv_lead_delete(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.cv_lead_try(text, text),
  app.cv_lead_save(text, text, text, app.job_category, text, text, int, text, text, text, text, text),
  app.cv_lead_open(uuid), app.cv_lead_delete(uuid) TO app_user;
