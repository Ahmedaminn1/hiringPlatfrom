-- كود تطبيق التحقق في دخول الأدمن بقى بإعداد: admin_totp_required. القيمة false = الدخول بالإيميل والباسورد بس (قفل بعد 5 محاولات غلط ثابت).
-- لو اتحوّل لـ true، الكود بيبقى مطلوب زي الأول، من غير أي تعديل في الكود.
INSERT INTO app.platform_settings(key, value) VALUES ('admin_totp_required', 'false'::jsonb) ON CONFLICT (key) DO NOTHING;

CREATE OR REPLACE FUNCTION app.admin_login_record(p_admin uuid, p_success boolean, p_totp_step bigint) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = app, public, pg_temp AS $$
DECLARE c app.admin_credentials; a app.admin_users; n int; good boolean;
        need_totp boolean := coalesce((app.setting_json('admin_totp_required') #>> '{}')::boolean, true);
BEGIN
  SELECT * INTO a FROM app.admin_users WHERE id = p_admin;
  SELECT * INTO c FROM app.admin_credentials WHERE admin_id = p_admin FOR UPDATE;
  IF a.id IS NULL OR c.admin_id IS NULL OR a.status <> 'active' THEN RAISE EXCEPTION 'invalid_account'; END IF;
  IF c.locked_until > now() THEN RETURN 'locked'; END IF;
  IF need_totp AND p_success AND c.totp_enabled_at IS NULL THEN RETURN 'totp_required'; END IF;
  good := p_success AND (NOT need_totp OR (p_totp_step IS NOT NULL AND (c.totp_last_step IS NULL OR p_totp_step > c.totp_last_step)));
  IF good THEN
    UPDATE app.admin_credentials SET failed_attempts = 0, last_failed_at = NULL, locked_until = NULL, totp_last_step = coalesce(p_totp_step, totp_last_step)
     WHERE admin_id = p_admin;
    INSERT INTO app.audit_log(actor_kind, actor_id, action, entity_type, entity_id) VALUES ('admin', p_admin, 'auth.admin_login', 'admin_user', p_admin);
    RETURN 'ok';
  END IF;
  n := CASE WHEN c.last_failed_at > now() - make_interval(mins => app.setting_int('login_failure_minutes', 15))
            THEN c.failed_attempts + 1 ELSE 1 END;
  IF n >= app.setting_int('login_max_failures', 5) THEN
    UPDATE app.admin_credentials SET failed_attempts = 0, last_failed_at = now(),
           locked_until = now() + make_interval(mins => app.setting_int('login_lock_minutes', 15))
     WHERE admin_id = p_admin;
    INSERT INTO app.audit_log(actor_kind, action, entity_type, entity_id, reason)
    VALUES ('system', 'auth.admin_locked', 'admin_user', p_admin, 'too_many_failed_logins');
    RETURN 'locked';
  END IF;
  UPDATE app.admin_credentials SET failed_attempts = n, last_failed_at = now() WHERE admin_id = p_admin;
  RETURN 'invalid';
END $$;
