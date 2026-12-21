-- صفحة الشركة زي ما بتظهر للمتقدم: الموقع الإلكتروني وسنة التأسيس، ومعاهم المجال وعدد العمال اللي صاحب الشركة بيكتبهم من لوحته.
-- المجال وعدد العمال بيتخزنوا في جدول الشركات نفسه (هو مصدرهم الوحيد)، والباقي جنب بيانات التواصل.
ALTER TABLE app.company_contacts
  ADD COLUMN website      text CHECK (website IS NULL OR (length(website) <= 200 AND website ~* '^https?://[^\s]+$')),
  ADD COLUMN founded_year smallint CHECK (founded_year IS NULL OR founded_year BETWEEN 1900 AND 2100);

DROP FUNCTION app.company_contact_set(text, text, text, double precision, double precision, text, text, text[]);
DROP FUNCTION app.my_company_contact();
DROP FUNCTION app.public_job_contact(uuid);

CREATE FUNCTION app.company_contact_set(
  p_phone text, p_email text, p_address text, p_lat double precision, p_lng double precision,
  p_about text, p_city text, p_benefits text[],
  p_website text, p_founded_year smallint, p_size_band text, p_industry text
) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE v_benefits text[];
BEGIN
  IF app.current_company() IS NULL OR app.current_staff_role() IS DISTINCT FROM 'company_owner' THEN
    RAISE EXCEPTION 'forbidden';
  END IF;
  SELECT coalesce(array_agg(b), '{}') INTO v_benefits
    FROM (SELECT btrim(x) AS b FROM unnest(coalesce(p_benefits, '{}')) AS x) s
   WHERE b <> '' AND length(b) <= 120;
  INSERT INTO app.company_contacts(company_id, phone, email, address, lat, lng, about, city, benefits, website, founded_year)
  VALUES (app.current_company(), nullif(btrim(p_phone), ''), nullif(btrim(p_email), ''), nullif(btrim(p_address), ''), p_lat, p_lng,
          nullif(btrim(p_about), ''), nullif(btrim(p_city), ''), v_benefits, nullif(btrim(p_website), ''), p_founded_year)
  ON CONFLICT (company_id) DO UPDATE
    SET phone = EXCLUDED.phone, email = EXCLUDED.email, address = EXCLUDED.address, lat = EXCLUDED.lat, lng = EXCLUDED.lng,
        about = EXCLUDED.about, city = EXCLUDED.city, benefits = EXCLUDED.benefits, website = EXCLUDED.website,
        founded_year = EXCLUDED.founded_year, updated_at = now();
  UPDATE app.companies SET industry = nullif(btrim(p_industry), ''), size_band = nullif(btrim(p_size_band), '')
   WHERE id = app.current_company();
END $$;

CREATE FUNCTION app.my_company_contact() RETURNS TABLE (
  phone text, email text, address text, lat double precision, lng double precision, about text, city text, benefits text[],
  website text, founded_year smallint, size_band text, industry text
) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
SELECT c.phone, c.email, c.address, c.lat, c.lng, c.about, c.city, coalesce(c.benefits, '{}'), c.website, c.founded_year, co.size_band, co.industry
  FROM app.companies co
  LEFT JOIN app.company_contacts c ON c.company_id = co.id
 WHERE co.id = app.current_company()
$$;

-- للزوار: بيانات الشركة صاحبة وظيفة معروضة مش سرية (من غير رقم الشركة).
CREATE FUNCTION app.public_job_contact(p_job uuid) RETURNS TABLE (
  phone text, email text, address text, lat double precision, lng double precision, about text, city text, benefits text[], size_band text,
  website text, founded_year smallint
) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
SELECT c.phone, c.email, c.address, c.lat, c.lng, c.about, c.city, coalesce(c.benefits, '{}'), co.size_band, c.website, c.founded_year
  FROM app.public_job_list() p
  JOIN app.jobs j ON j.id = p.id
  JOIN app.companies co ON co.id = j.company_id
  LEFT JOIN app.company_contacts c ON c.company_id = j.company_id
 WHERE p.id = p_job AND NOT p.confidential
$$;

REVOKE EXECUTE ON FUNCTION app.company_contact_set(text, text, text, double precision, double precision, text, text, text[], text, smallint, text, text),
  app.my_company_contact(), app.public_job_contact(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.company_contact_set(text, text, text, double precision, double precision, text, text, text[], text, smallint, text, text),
  app.my_company_contact(), app.public_job_contact(uuid) TO app_user;
