-- نبذة الشركة ومزايا العمل والمدينة: صاحب الشركة بيكتبها من لوحته وبتظهر في صفحة الشركة للزوار.
-- بتتخزن جنب بيانات التواصل في نفس الجدول، والدوال بس هي اللي بتوصله.
ALTER TABLE app.company_contacts
  ADD COLUMN about    text CHECK (about IS NULL OR length(about) <= 1500),
  ADD COLUMN city     text CHECK (city IS NULL OR length(city) <= 60),
  ADD COLUMN benefits text[] NOT NULL DEFAULT '{}' CHECK (cardinality(benefits) <= 10);

DROP FUNCTION app.company_contact_set(text, text, text, double precision, double precision);
DROP FUNCTION app.my_company_contact();
DROP FUNCTION app.public_job_contact(uuid);

CREATE FUNCTION app.company_contact_set(
  p_phone text, p_email text, p_address text, p_lat double precision, p_lng double precision,
  p_about text, p_city text, p_benefits text[]
) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE v_benefits text[];
BEGIN
  IF app.current_company() IS NULL OR app.current_staff_role() IS DISTINCT FROM 'company_owner' THEN
    RAISE EXCEPTION 'forbidden';
  END IF;
  SELECT coalesce(array_agg(b), '{}') INTO v_benefits
    FROM (SELECT btrim(x) AS b FROM unnest(coalesce(p_benefits, '{}')) AS x) s
   WHERE b <> '' AND length(b) <= 120;
  INSERT INTO app.company_contacts(company_id, phone, email, address, lat, lng, about, city, benefits)
  VALUES (app.current_company(), nullif(btrim(p_phone), ''), nullif(btrim(p_email), ''), nullif(btrim(p_address), ''), p_lat, p_lng,
          nullif(btrim(p_about), ''), nullif(btrim(p_city), ''), v_benefits)
  ON CONFLICT (company_id) DO UPDATE
    SET phone = EXCLUDED.phone, email = EXCLUDED.email, address = EXCLUDED.address, lat = EXCLUDED.lat, lng = EXCLUDED.lng,
        about = EXCLUDED.about, city = EXCLUDED.city, benefits = EXCLUDED.benefits, updated_at = now();
END $$;

CREATE FUNCTION app.my_company_contact() RETURNS TABLE (
  phone text, email text, address text, lat double precision, lng double precision, about text, city text, benefits text[]
) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
SELECT c.phone, c.email, c.address, c.lat, c.lng, c.about, c.city, c.benefits
  FROM app.company_contacts c WHERE c.company_id = app.current_company()
$$;

-- للزوار: بيانات الشركة صاحبة وظيفة معروضة مش سرية (من غير رقم الشركة).
CREATE FUNCTION app.public_job_contact(p_job uuid) RETURNS TABLE (
  phone text, email text, address text, lat double precision, lng double precision, about text, city text, benefits text[], size_band text
) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
SELECT c.phone, c.email, c.address, c.lat, c.lng, c.about, c.city, c.benefits, co.size_band
  FROM app.public_job_list() p
  JOIN app.jobs j ON j.id = p.id
  JOIN app.company_contacts c ON c.company_id = j.company_id
  JOIN app.companies co ON co.id = j.company_id
 WHERE p.id = p_job AND NOT p.confidential
$$;

REVOKE EXECUTE ON FUNCTION app.company_contact_set(text, text, text, double precision, double precision, text, text, text[]),
  app.my_company_contact(), app.public_job_contact(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.company_contact_set(text, text, text, double precision, double precision, text, text, text[]),
  app.my_company_contact(), app.public_job_contact(uuid) TO app_user;
