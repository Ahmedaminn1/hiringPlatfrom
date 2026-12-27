-- The trash button on the admin lists takes a company or an applicant off the list and nothing else: every row stays, the
-- company keeps working, the person keeps their account, and an admin can put them back.
--
-- A table of its own, so that nothing on companies or candidates changes and only admins can see or set it.

CREATE TABLE app.admin_hidden (
  kind      text NOT NULL CHECK (kind IN ('company', 'candidate')),
  target_id uuid NOT NULL,
  hidden_by uuid NOT NULL,
  hidden_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (kind, target_id)
);
ALTER TABLE app.admin_hidden ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.admin_hidden FORCE ROW LEVEL SECURITY;
CREATE POLICY admin_hidden_admin ON app.admin_hidden FOR ALL USING (app.is_admin()) WITH CHECK (app.is_admin());
REVOKE ALL ON app.admin_hidden FROM PUBLIC;
GRANT SELECT, INSERT, DELETE ON app.admin_hidden TO app_user;

-- Migration 081 let a senior admin remove the rows for good. The owner does not want that from the admin at all.
-- allow-destructive: drops a function, no data
DROP FUNCTION app.admin_delete_candidate(uuid);
-- allow-destructive: drops a function, no data
DROP FUNCTION app.admin_delete_company(uuid, text);

-- The admin lists show a company's logo whatever its state; the public functions of migration 041 stay as they are.
CREATE FUNCTION app.admin_company_logo(p_company uuid) RETURNS TABLE (storage_key text, content_type text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
SELECT l.storage_key, l.content_type FROM app.company_logos l WHERE l.company_id = p_company AND app.is_admin()
$$;
REVOKE EXECUTE ON FUNCTION app.admin_company_logo(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.admin_company_logo(uuid) TO app_user;
