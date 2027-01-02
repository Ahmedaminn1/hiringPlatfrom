-- صلاحيات لوحة الإدارة: صاحب المنصة (senior_admin) بيضيف موظفين بحسابات منفصلة ويحدد لكل واحد يشوف ويعدّل إيه.
--
-- * senior_admin has everything. An 'admin' has only what is stored on its row. The API checks the row on every request
--   (apps/api/src/shared/admin-permissions.ts), so a change applies at once, not at the next sign-in.
-- * The dashboard creates and edits 'admin' rows only; a senior_admin is still made by scripts/create-admin.mjs.
-- * Only a senior_admin may write admin_users: before this, any signed-in admin could.
-- * The new admin chooses the password from a one-time link (72 hours), as company staff do.

ALTER TABLE app.admin_users
  -- typed by the owner, and shown to the person on their own dashboard
  ADD COLUMN department text NOT NULL DEFAULT '' CHECK (char_length(department) <= 60),
  ADD COLUMN permissions text[] NOT NULL DEFAULT '{}',
  ADD CONSTRAINT admin_users_permissions_known CHECK (permissions <@ ARRAY[
    'companies.view','companies.manage','companies.stop','applicants.view','applicants.manage','cvs.view','cvs.manage','cvs.delete',
    'reports.view','reports.manage','appeals.view','appeals.manage','deletions.view','verification.view','verification.manage',
    'packages.view','packages.manage','internships.view','internships.manage','whatsapp.view','audit.view','runs.view']::text[]);

-- Admin accounts that already exist keep what they could do until now.
UPDATE app.admin_users SET permissions = ARRAY[
    'companies.view','companies.manage','companies.stop','applicants.view','applicants.manage','cvs.view','cvs.manage','cvs.delete',
    'reports.view','reports.manage','appeals.view','appeals.manage','deletions.view','verification.view','verification.manage',
    'packages.view','packages.manage','internships.view','internships.manage','whatsapp.view','audit.view','runs.view']
 WHERE role = 'admin';

-- Admins still read the table (names in the audit log); only the owner and the system context write it.
DROP POLICY admin_users_admin ON app.admin_users;
CREATE POLICY admin_users_read ON app.admin_users FOR SELECT USING (app.is_admin());
CREATE POLICY admin_users_insert ON app.admin_users FOR INSERT
  WITH CHECK (app.ctx('actor_kind') = 'system' OR app.is_senior_admin());
CREATE POLICY admin_users_update ON app.admin_users FOR UPDATE
  USING (app.ctx('actor_kind') = 'system' OR app.is_senior_admin())
  WITH CHECK (app.ctx('actor_kind') = 'system' OR app.is_senior_admin());
CREATE POLICY admin_users_delete ON app.admin_users FOR DELETE
  USING (app.ctx('actor_kind') = 'system' OR app.is_senior_admin());

CREATE TABLE app.admin_setup_tokens (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id    uuid NOT NULL REFERENCES app.admin_users(id) ON DELETE CASCADE,
  token_hash  text NOT NULL UNIQUE CHECK (token_hash ~ '^[0-9a-f]{64}$'),
  created_by  uuid NOT NULL REFERENCES app.admin_users(id),
  created_at  timestamptz NOT NULL DEFAULT now(),
  expires_at  timestamptz NOT NULL,
  used_at     timestamptz
);
CREATE INDEX ON app.admin_setup_tokens(admin_id);
ALTER TABLE app.admin_setup_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.admin_setup_tokens FORCE ROW LEVEL SECURITY;
REVOKE ALL ON app.admin_setup_tokens FROM app_user;   -- only the functions below

CREATE FUNCTION app.admin_team_list()
RETURNS TABLE (id uuid, full_name text, department text, email citext, role app.admin_role, status app.account_status, permissions text[],
               has_password boolean, created_at timestamptz)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
BEGIN
  IF NOT app.is_senior_admin() THEN RAISE EXCEPTION 'senior_admin_required'; END IF;
  RETURN QUERY
    SELECT a.id, a.full_name, a.department, a.email, a.role, a.status, a.permissions,
           EXISTS (SELECT 1 FROM app.admin_credentials c WHERE c.admin_id = a.id), a.created_at
      FROM app.admin_users a
     ORDER BY a.role DESC, a.status, a.full_name;
END $$;

-- A new link replaces the person's older ones. Returns the expiry.
CREATE FUNCTION app.admin_team_link(p_admin uuid, p_token_hash text) RETURNS timestamptz
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE exp timestamptz := now() + interval '72 hours';
BEGIN
  IF NOT app.is_senior_admin() THEN RAISE EXCEPTION 'senior_admin_required'; END IF;
  IF p_token_hash IS NULL OR p_token_hash !~ '^[0-9a-f]{64}$' THEN RAISE EXCEPTION 'invalid_token_hash'; END IF;
  IF NOT EXISTS (SELECT 1 FROM app.admin_users WHERE id = p_admin AND role = 'admin' AND status = 'active') THEN
    RAISE EXCEPTION 'admin_not_found';
  END IF;
  UPDATE app.admin_setup_tokens SET used_at = now() WHERE admin_id = p_admin AND used_at IS NULL;
  INSERT INTO app.admin_setup_tokens(admin_id, token_hash, created_by, expires_at)
  VALUES (p_admin, p_token_hash, app.current_user_id(), exp);
  INSERT INTO app.audit_log(actor_kind, actor_id, action, entity_type, entity_id)
  VALUES ('admin', app.current_user_id(), 'admin_team.link', 'admin_user', p_admin);
  RETURN exp;
END $$;

CREATE FUNCTION app.admin_team_add(p_name text, p_email citext, p_department text, p_permissions text[], p_token_hash text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE new_id uuid;
BEGIN
  IF NOT app.is_senior_admin() THEN RAISE EXCEPTION 'senior_admin_required'; END IF;
  -- one address, one kind of account: the sign-in form is shared with company staff
  IF EXISTS (SELECT 1 FROM app.admin_users WHERE email = p_email)
     OR EXISTS (SELECT 1 FROM app.staff_users WHERE email = p_email) THEN
    RAISE EXCEPTION 'email_taken';
  END IF;
  INSERT INTO app.admin_users(full_name, email, department, role, permissions)
  VALUES (p_name, p_email, p_department, 'admin', p_permissions) RETURNING id INTO new_id;
  INSERT INTO app.audit_log(actor_kind, actor_id, action, entity_type, entity_id, after)
  VALUES ('admin', app.current_user_id(), 'admin_team.add', 'admin_user', new_id, jsonb_build_object('permissions', p_permissions));
  PERFORM app.admin_team_link(new_id, p_token_hash);
  RETURN new_id;
END $$;

CREATE FUNCTION app.admin_team_update(p_admin uuid, p_name text, p_department text, p_permissions text[], p_active boolean) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE a app.admin_users;
BEGIN
  IF NOT app.is_senior_admin() THEN RAISE EXCEPTION 'senior_admin_required'; END IF;
  SELECT * INTO a FROM app.admin_users WHERE id = p_admin AND role = 'admin' FOR UPDATE;
  IF a.id IS NULL THEN RAISE EXCEPTION 'admin_not_found'; END IF;
  UPDATE app.admin_users
     SET full_name = p_name, department = p_department, permissions = p_permissions,
         status = CASE WHEN p_active THEN 'active' ELSE 'disabled' END::app.account_status
   WHERE id = p_admin;
  IF NOT p_active THEN
    UPDATE app.staff_admin_refresh_tokens SET revoked_at = now() WHERE admin_id = p_admin AND revoked_at IS NULL;
    UPDATE app.admin_setup_tokens SET used_at = now() WHERE admin_id = p_admin AND used_at IS NULL;
  END IF;
  INSERT INTO app.audit_log(actor_kind, actor_id, action, entity_type, entity_id, before, after)
  VALUES ('admin', app.current_user_id(), 'admin_team.update', 'admin_user', p_admin,
          jsonb_build_object('permissions', a.permissions, 'status', a.status),
          jsonb_build_object('permissions', p_permissions, 'status', CASE WHEN p_active THEN 'active' ELSE 'disabled' END));
END $$;

-- From the link, with no login: the token is the proof.
CREATE FUNCTION app.admin_set_password(p_token_hash text, p_password_hash text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE t app.admin_setup_tokens;
BEGIN
  SELECT * INTO t FROM app.admin_setup_tokens WHERE token_hash = p_token_hash FOR UPDATE;
  IF t.id IS NULL OR t.used_at IS NOT NULL OR t.expires_at <= now() THEN RAISE EXCEPTION 'setup_link_invalid'; END IF;
  IF NOT EXISTS (SELECT 1 FROM app.admin_users WHERE id = t.admin_id AND status = 'active') THEN
    RAISE EXCEPTION 'setup_link_invalid';
  END IF;
  UPDATE app.admin_setup_tokens SET used_at = now() WHERE id = t.id;
  INSERT INTO app.admin_credentials(admin_id, password_hash) VALUES (t.admin_id, p_password_hash)
  ON CONFLICT (admin_id) DO UPDATE SET password_hash = EXCLUDED.password_hash, password_changed_at = now(),
                                       failed_attempts = 0, last_failed_at = NULL, locked_until = NULL;
  UPDATE app.staff_admin_refresh_tokens SET revoked_at = now() WHERE admin_id = t.admin_id AND revoked_at IS NULL;
  INSERT INTO app.audit_log(actor_kind, actor_id, action, entity_type, entity_id)
  VALUES ('admin', t.admin_id, 'admin_team.password_set', 'admin_user', t.admin_id);
  RETURN t.admin_id;
END $$;

REVOKE EXECUTE ON FUNCTION app.admin_team_list(), app.admin_team_link(uuid, text),
  app.admin_team_add(text, citext, text, text[], text), app.admin_team_update(uuid, text, text, text[], boolean),
  app.admin_set_password(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.admin_team_list(), app.admin_team_link(uuid, text),
  app.admin_team_add(text, citext, text, text[], text), app.admin_team_update(uuid, text, text, text[], boolean),
  app.admin_set_password(text, text) TO app_user;
