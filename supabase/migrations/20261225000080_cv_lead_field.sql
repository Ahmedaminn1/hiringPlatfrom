-- The CV page: someone whose field is not in the list now writes it.
-- Tests: supabase/tests/cv_leads_test.sql.
--
-- The twelve-argument app.cv_lead_save of 079 stays, so the API that is running while this is applied keeps working.
-- A row with neither a category nor words is one sent before this.

ALTER TABLE app.cv_leads
  ADD COLUMN category_other text CHECK (length(category_other) BETWEEN 2 AND 80),
  ADD CONSTRAINT cv_leads_one_field CHECK (category IS NULL OR category_other IS NULL);
GRANT SELECT (category_other) ON app.cv_leads TO app_user;

CREATE FUNCTION app.cv_lead_save(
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
    status = 'new',
    sent_at = now()
$$;

CREATE OR REPLACE FUNCTION app.cv_lead_save(
  p_name text, p_phone text, p_email text, p_category app.job_category, p_governorate text, p_experience text, p_salary int,
  p_message text, p_link text, p_key text, p_file_name text, p_consent_version text
) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
  SELECT app.cv_lead_save(p_name, p_phone, p_email, p_category, p_governorate, p_experience, p_salary, p_message, p_link, p_key,
                          p_file_name, p_consent_version, NULL::text)
$$;

REVOKE EXECUTE ON FUNCTION
  app.cv_lead_save(text, text, text, app.job_category, text, text, int, text, text, text, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION
  app.cv_lead_save(text, text, text, app.job_category, text, text, int, text, text, text, text, text, text) TO app_user;
