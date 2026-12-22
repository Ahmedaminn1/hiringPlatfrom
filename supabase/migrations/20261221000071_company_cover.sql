-- غلاف الشركة: صورة عريضة فوق صفحة الشركة. صاحب الشركة يرفعها، وتظهر للناس لما الشركة تتوثّق (زي الشعار).
-- الصورة في الـ bucket الخاص والـ API بيقدّمها. الجدول مفيهوش صلاحية مباشرة: الدوال بس.
CREATE TABLE app.company_covers (
  company_id   uuid PRIMARY KEY REFERENCES app.companies(id) ON DELETE CASCADE,
  storage_key  text NOT NULL,
  content_type text NOT NULL CHECK (content_type IN ('image/png', 'image/jpeg', 'image/webp')),
  updated_at   timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE app.company_covers ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.company_covers FORCE ROW LEVEL SECURITY;
REVOKE ALL ON app.company_covers FROM PUBLIC, app_user;

CREATE TRIGGER trg_company_cover_gone AFTER UPDATE OF storage_key OR DELETE ON app.company_covers
  FOR EACH ROW EXECUTE FUNCTION app.queue_storage_deletion();

CREATE FUNCTION app.company_cover_set(p_key text, p_type text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
BEGIN
  IF app.current_company() IS NULL OR app.current_staff_role() IS DISTINCT FROM 'company_owner' THEN
    RAISE EXCEPTION 'forbidden';
  END IF;
  INSERT INTO app.company_covers(company_id, storage_key, content_type) VALUES (app.current_company(), p_key, p_type)
  ON CONFLICT (company_id) DO UPDATE SET storage_key = EXCLUDED.storage_key, content_type = EXCLUDED.content_type, updated_at = now();
END $$;

CREATE FUNCTION app.company_cover_remove() RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
BEGIN
  IF app.current_company() IS NULL OR app.current_staff_role() IS DISTINCT FROM 'company_owner' THEN
    RAISE EXCEPTION 'forbidden';
  END IF;
  -- allow-destructive: the company's own cover row; its object is queued for deletion by the trigger
  DELETE FROM app.company_covers WHERE company_id = app.current_company();
END $$;

CREATE FUNCTION app.my_company_cover() RETURNS TABLE (storage_key text, content_type text, verified boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
SELECT l.storage_key, l.content_type, c.verification = 'verified'
  FROM app.companies c LEFT JOIN app.company_covers l ON l.company_id = c.id
 WHERE c.id = app.current_company()
$$;

-- للزوار: غلاف الشركة صاحبة وظيفة معروضة (شركة موثّقة، مش وظيفة سرية).
CREATE FUNCTION app.public_job_cover(p_job uuid) RETURNS TABLE (storage_key text, content_type text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
SELECT l.storage_key, l.content_type
  FROM app.public_job_list() p
  JOIN app.jobs j ON j.id = p.id
  JOIN app.companies c ON c.id = j.company_id AND c.verification = 'verified'
  JOIN app.company_covers l ON l.company_id = c.id
 WHERE p.id = p_job AND NOT p.confidential
$$;

REVOKE EXECUTE ON FUNCTION app.company_cover_set(text, text), app.company_cover_remove(), app.my_company_cover(), app.public_job_cover(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.company_cover_set(text, text), app.company_cover_remove(), app.my_company_cover(), app.public_job_cover(uuid) TO app_user;
