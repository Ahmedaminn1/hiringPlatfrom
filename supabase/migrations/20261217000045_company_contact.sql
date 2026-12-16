-- بيانات تواصل الشركة وموقعها على الخريطة: موبايل وإيميل وعنوان ونقطة (خط عرض وطول).
-- صاحب الشركة بس هو اللي يكتبها، وبتظهر للزوار في إعلانات الشركة وصفحتها (من غير الوظايف السرية).
-- الجدول ده مفيهوش صلاحية مباشرة: الدوال بس.
CREATE TABLE app.company_contacts (
  company_id uuid PRIMARY KEY REFERENCES app.companies(id) ON DELETE CASCADE,
  phone      text CHECK (phone IS NULL OR phone ~ '^\+?[0-9 ()-]{7,20}$'),
  email      text CHECK (email IS NULL OR (email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' AND length(email) <= 200)),
  address    text CHECK (address IS NULL OR length(address) <= 300),
  lat        double precision CHECK (lat IS NULL OR lat BETWEEN 21.5 AND 32),
  lng        double precision CHECK (lng IS NULL OR lng BETWEEN 24.5 AND 37),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((lat IS NULL) = (lng IS NULL))
);
ALTER TABLE app.company_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.company_contacts FORCE ROW LEVEL SECURITY;
REVOKE ALL ON app.company_contacts FROM PUBLIC, app_user;

-- صاحب الشركة بس. القيم الفاضية بتتحول NULL، والنقطة الاتنين مع بعض أو ولا واحدة.
CREATE FUNCTION app.company_contact_set(p_phone text, p_email text, p_address text, p_lat double precision, p_lng double precision)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
BEGIN
  IF app.current_company() IS NULL OR app.current_staff_role() IS DISTINCT FROM 'company_owner' THEN
    RAISE EXCEPTION 'forbidden';
  END IF;
  INSERT INTO app.company_contacts(company_id, phone, email, address, lat, lng)
  VALUES (app.current_company(), nullif(btrim(p_phone), ''), nullif(btrim(p_email), ''), nullif(btrim(p_address), ''), p_lat, p_lng)
  ON CONFLICT (company_id) DO UPDATE
    SET phone = EXCLUDED.phone, email = EXCLUDED.email, address = EXCLUDED.address, lat = EXCLUDED.lat, lng = EXCLUDED.lng,
        updated_at = now();
END $$;

-- بيانات شركتي: لأي عضو في الفريق.
CREATE FUNCTION app.my_company_contact() RETURNS TABLE (phone text, email text, address text, lat double precision, lng double precision)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
SELECT c.phone, c.email, c.address, c.lat, c.lng FROM app.company_contacts c WHERE c.company_id = app.current_company()
$$;

-- للزوار: بيانات التواصل للشركة صاحبة وظيفة معروضة مش سرية. مفيش رقم شركة، ولا أي بيانات تانية.
CREATE FUNCTION app.public_job_contact(p_job uuid) RETURNS TABLE (phone text, email text, address text, lat double precision, lng double precision)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
SELECT c.phone, c.email, c.address, c.lat, c.lng
  FROM app.public_job_list() p
  JOIN app.jobs j ON j.id = p.id
  JOIN app.company_contacts c ON c.company_id = j.company_id
 WHERE p.id = p_job AND NOT p.confidential
$$;

REVOKE EXECUTE ON FUNCTION app.company_contact_set(text, text, text, double precision, double precision), app.my_company_contact(),
  app.public_job_contact(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.company_contact_set(text, text, text, double precision, double precision), app.my_company_contact(),
  app.public_job_contact(uuid) TO app_user;
