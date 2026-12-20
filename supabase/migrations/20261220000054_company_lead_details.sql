-- طلب انضمام الشركة: معلومات عن الشركة (مجال، مدينة، سنة التأسيس، موقع، نبذة). كلها اختيارية، والأدمن بيشوفها وهو بيعمل الحساب.
ALTER TABLE app.company_leads
  ADD COLUMN industry     text     CHECK (industry IS NULL OR length(industry) <= 120),
  ADD COLUMN city         text     CHECK (city IS NULL OR length(city) <= 60),
  ADD COLUMN founded_year smallint CHECK (founded_year IS NULL OR founded_year BETWEEN 1900 AND 2100),
  ADD COLUMN website      text     CHECK (website IS NULL OR length(website) <= 200),
  ADD COLUMN about        text     CHECK (about IS NULL OR length(about) <= 1500);

DROP FUNCTION app.create_company_lead(text, text, text, text, text);

CREATE FUNCTION app.create_company_lead(
  p_company text, p_contact text, p_phone text, p_email text, p_need text,
  p_industry text DEFAULT NULL, p_city text DEFAULT NULL, p_founded_year int DEFAULT NULL,
  p_website text DEFAULT NULL, p_about text DEFAULT NULL
) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE lid uuid;
BEGIN
  IF p_phone IS NULL OR p_phone !~ '^\+[1-9][0-9]{7,14}$' THEN RAISE EXCEPTION 'invalid_phone'; END IF;
  IF coalesce(length(btrim(p_company)), 0) NOT BETWEEN 1 AND 200 OR coalesce(length(btrim(p_contact)), 0) NOT BETWEEN 1 AND 120
     OR coalesce(length(btrim(p_need)), 0) NOT BETWEEN 1 AND 2000 THEN
    RAISE EXCEPTION 'invalid_lead';
  END IF;
  IF p_founded_year IS NOT NULL AND p_founded_year NOT BETWEEN 1900 AND 2100 THEN RAISE EXCEPTION 'invalid_lead'; END IF;
  IF length(coalesce(p_industry, '')) > 120 OR length(coalesce(p_city, '')) > 60
     OR length(coalesce(p_website, '')) > 200 OR length(coalesce(p_about, '')) > 1500 THEN
    RAISE EXCEPTION 'invalid_lead';
  END IF;
  -- نفس الرقم في يوم واحد يبقى نفس الطلب (دوبل كليك أو محاولة تانية)
  SELECT id INTO lid FROM app.company_leads WHERE phone = p_phone AND created_at > now() - interval '1 day' ORDER BY created_at DESC LIMIT 1;
  IF lid IS NOT NULL THEN RETURN lid; END IF;
  INSERT INTO app.company_leads(company_name, contact_name, phone, email, need, industry, city, founded_year, website, about)
  VALUES (btrim(p_company), btrim(p_contact), p_phone, nullif(btrim(p_email), ''), btrim(p_need),
          nullif(btrim(p_industry), ''), nullif(btrim(p_city), ''), p_founded_year::smallint,
          nullif(btrim(p_website), ''), nullif(btrim(p_about), ''))
  RETURNING id INTO lid;
  RETURN lid;
END $$;

REVOKE EXECUTE ON FUNCTION app.create_company_lead(text, text, text, text, text, text, text, int, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.create_company_lead(text, text, text, text, text, text, text, int, text, text) TO app_user;
