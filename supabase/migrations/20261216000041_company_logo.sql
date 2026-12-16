-- شعار الشركة: صاحب الشركة يرفع صورة واحدة، وتظهر على الإعلانات وصفحة الوظيفة للشركات الموثّقة بس.
-- الصورة نفسها في الـ bucket الخاص، والـ API بيقدّمها. الجدول ده مفيهوش أي صلاحية مباشرة: الدوال بس.
CREATE TABLE app.company_logos (
  company_id   uuid PRIMARY KEY REFERENCES app.companies(id) ON DELETE CASCADE,
  storage_key  text NOT NULL,
  content_type text NOT NULL CHECK (content_type IN ('image/png', 'image/jpeg', 'image/webp')),
  updated_at   timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE app.company_logos ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.company_logos FORCE ROW LEVEL SECURITY;
REVOKE ALL ON app.company_logos FROM PUBLIC, app_user;

-- الصورة القديمة بتتمسح من الـ bucket لما تتبدّل أو تتشال (نفس طابور migration 031).
CREATE TRIGGER trg_company_logo_gone AFTER UPDATE OF storage_key OR DELETE ON app.company_logos
  FOR EACH ROW EXECUTE FUNCTION app.queue_storage_deletion();

-- صاحب الشركة بس.
CREATE FUNCTION app.company_logo_set(p_key text, p_type text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
BEGIN
  IF app.current_company() IS NULL OR app.current_staff_role() IS DISTINCT FROM 'company_owner' THEN
    RAISE EXCEPTION 'forbidden';
  END IF;
  INSERT INTO app.company_logos(company_id, storage_key, content_type) VALUES (app.current_company(), p_key, p_type)
  ON CONFLICT (company_id) DO UPDATE SET storage_key = EXCLUDED.storage_key, content_type = EXCLUDED.content_type, updated_at = now();
END $$;

CREATE FUNCTION app.company_logo_remove() RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
BEGIN
  IF app.current_company() IS NULL OR app.current_staff_role() IS DISTINCT FROM 'company_owner' THEN
    RAISE EXCEPTION 'forbidden';
  END IF;
  -- allow-destructive: the company's own logo row; its object is queued for deletion by the trigger
  DELETE FROM app.company_logos WHERE company_id = app.current_company();
END $$;

-- شعار شركتي: لأي عضو في الفريق (علشان يشوفه)، ومعاه هل الشركة موثّقة (يعني بيظهر للناس).
CREATE FUNCTION app.my_company_logo() RETURNS TABLE (storage_key text, content_type text, verified boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
SELECT l.storage_key, l.content_type, c.verification = 'verified'
  FROM app.companies c LEFT JOIN app.company_logos l ON l.company_id = c.id
 WHERE c.id = app.current_company()
$$;

-- للزوار: أي من الوظايف دي ليها شعار يظهر؟ (شركة موثّقة، ومش وظيفة سرية). مفيش غير رقم الوظيفة.
CREATE FUNCTION app.public_job_logos(p_ids uuid[]) RETURNS TABLE (job_id uuid)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
SELECT p.id
  FROM app.public_job_list() p
  JOIN app.jobs j ON j.id = p.id
  JOIN app.companies c ON c.id = j.company_id AND c.verification = 'verified'
  JOIN app.company_logos l ON l.company_id = c.id
 WHERE p.id = ANY (p_ids) AND NOT p.confidential
$$;

CREATE FUNCTION app.public_job_logo(p_job uuid) RETURNS TABLE (storage_key text, content_type text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
SELECT l.storage_key, l.content_type
  FROM app.public_job_list() p
  JOIN app.jobs j ON j.id = p.id
  JOIN app.companies c ON c.id = j.company_id AND c.verification = 'verified'
  JOIN app.company_logos l ON l.company_id = c.id
 WHERE p.id = p_job AND NOT p.confidential
$$;

REVOKE EXECUTE ON FUNCTION app.company_logo_set(text, text), app.company_logo_remove(), app.my_company_logo(),
  app.public_job_logos(uuid[]), app.public_job_logo(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.company_logo_set(text, text), app.company_logo_remove(), app.my_company_logo(),
  app.public_job_logos(uuid[]), app.public_job_logo(uuid) TO app_user;
